import { usersCol, type UserDoc } from "@/lib/firebase/collections";
import { sendMail } from "@/lib/email";
import { subscriptionExpiredEmail } from "@/lib/emailTemplates";

export interface ExpireSubscriptionsSummary {
  checked: number;
  expired: number;
  emailsSent: number;
  errors: number;
}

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
