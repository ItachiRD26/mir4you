import { FieldValue } from "firebase-admin/firestore";
import { usersCol, type UserDoc } from "@/lib/firebase/collections";
import { sendMail } from "@/lib/email";
import { subscriptionExpiredEmail, subscriptionRenewalReminderEmail } from "@/lib/emailTemplates";

export interface ExpireSubscriptionsSummary {
  checked: number;
  expired: number;
  emailsSent: number;
  errors: number;
}

export interface RenewalRemindersSummary {
  checked: number;
  sent: number;
  errors: number;
}

// Cuanto antes del vencimiento se manda el recordatorio (ver subscriptionRenewalReminderEmail
// en lib/emailTemplates.ts) -- pedido del dueño, dic 2026: "necesitamos un flujo fijo de
// usuarios mensuales" + el hallazgo de que en cripto no existe un auto-cobro real
// (NOWPayments "Crypto Subscriptions" exige que el cliente deposite plata de antemano en un
// saldo propio, no es un cargo automatico tipo tarjeta) -- el unico lado del problema que SI
// se puede atacar es recordarle a la gente que renueve ANTES de quedarse sin acceso, no
// despues.
const REMINDER_WINDOW_MS = 3 * 24 * 60 * 60 * 1000;

// Antes subscriptionStatus solo se escribia como "active" (recordPayment) o "none" (alta
// de usuario) -- NUNCA como "expired", aunque ese es un valor valido del tipo (ver
// UserDoc en lib/firebase/collections.ts). El acceso en si nunca estuvo roto (canSearch/
// isSubscriptionActive en lib/access.ts comparan la fecha en vivo, no leen solo el string),
// pero el panel de admin mostraba "activa" para gente que vencio hace meses, y no habia
// ningun gancho para mandar un correo de "se te vencio" -- este cron (ver
// app/api/cron/subscription-expiry/route.ts) es ese gancho: corrige el campo Y manda el
// correo en el mismo paso en que detecta el vencimiento.
export async function expireOverdueSubscriptions(): Promise<ExpireSubscriptionsSummary> {
  // Un solo where de igualdad (sin ordenar) -- no hace falta indice compuesto, mismo
  // criterio que el resto de las queries de este tipo en el proyecto.
  const snap = await usersCol.where("subscriptionStatus", "==", "active").get();
  const now = Date.now();

  let expired = 0;
  let emailsSent = 0;
  let errors = 0;

  for (const docSnap of snap.docs) {
    const user = docSnap.data() as UserDoc;
    const periodEndMs = user.subscriptionCurrentPeriodEnd?.toMillis() ?? 0;
    if (periodEndMs > now) continue; // todavia vigente

    try {
      await docSnap.ref.update({ subscriptionStatus: "expired" });
      expired++;

      try {
        const content = subscriptionExpiredEmail({ name: user.name }, user.preferredLocale);
        await sendMail({ to: user.email, subject: content.subject, html: content.html, text: content.text });
        emailsSent++;
      } catch (err) {
        console.error(`expireOverdueSubscriptions: no se pudo mandar el correo de vencimiento a ${docSnap.id}:`, err);
      }
    } catch (err) {
      errors++;
      console.error(`expireOverdueSubscriptions: error marcando vencida la cuenta ${docSnap.id}:`, err);
    }
  }

  return { checked: snap.size, expired, emailsSent, errors };
}

// Corre en el mismo cron horario que expireOverdueSubscriptions (ver
// app/api/cron/subscription-expiry/route.ts), pero es una funcion/query aparte a
// proposito -- mismo criterio que el resto del proyecto: mas simple leer la coleccion de
// "active" dos veces por hora (costo real nulo a esta escala) que mezclar dos chequeos
// distintos en un solo loop.
export async function sendRenewalReminders(): Promise<RenewalRemindersSummary> {
  const snap = await usersCol.where("subscriptionStatus", "==", "active").get();
  const now = Date.now();

  let sent = 0;
  let errors = 0;

  for (const docSnap of snap.docs) {
    const user = docSnap.data() as UserDoc;
    const periodEndMs = user.subscriptionCurrentPeriodEnd?.toMillis() ?? 0;
    if (periodEndMs <= now) continue; // ya vencida -- eso lo maneja expireOverdueSubscriptions
    if (periodEndMs - now > REMINDER_WINDOW_MS) continue; // todavia falta mas de 3 dias
    if (user.renewalReminderSentAt) continue; // ya se le mando para este ciclo (ver recordPayment, que lo resetea en cada pago nuevo)

    try {
      const content = subscriptionRenewalReminderEmail(
        { name: user.name, periodEnd: new Date(periodEndMs) },
        user.preferredLocale,
      );
      await sendMail({ to: user.email, subject: content.subject, html: content.html, text: content.text });
      await docSnap.ref.update({ renewalReminderSentAt: FieldValue.serverTimestamp() });
      sent++;
    } catch (err) {
      errors++;
      console.error(`sendRenewalReminders: no se pudo mandar el recordatorio a ${docSnap.id}:`, err);
    }
  }

  return { checked: snap.size, sent, errors };
}
