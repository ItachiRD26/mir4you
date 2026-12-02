import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { db } from "@/lib/firebase/admin";
import {
  paymentsCol,
  referralCodesCol,
  referralsCol,
  usersCol,
  type PaymentDoc,
  type ReferralDoc,
  type UserDoc,
} from "@/lib/firebase/collections";
import { commissionForAmount, PLAN_DAYS, priceForPlan, round2, type PlanKey } from "@/lib/pricing";
import { sendMail } from "@/lib/email";
import { commissionEarnedEmail, paymentConfirmationEmail } from "@/lib/emailTemplates";

export function normalizeReferralCode(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
}

// Codigo "lindo" por defecto a partir del nombre del influencer (ej. "Tilto Games" ->
// "TILTOGAMES") -- el admin lo puede editar a mano antes de confirmar, esto es solo una
// sugerencia de partida.
export function suggestReferralCode(name: string): string {
  const base = normalizeReferralCode(name).slice(0, 12);
  return base || "INFLUENCER";
}

export interface InfluencerLookup {
  uid: string;
}

// Busqueda O(1) por id de doc -- ver comentario de referralCodesCol en collections.ts.
export async function resolveReferralCode(rawCode: string): Promise<InfluencerLookup | null> {
  const code = normalizeReferralCode(rawCode);
  if (!code) return null;
  const snap = await referralCodesCol.doc(code).get();
  if (!snap.exists) return null;
  const data = snap.data() as { influencerUid: string } | undefined;
  if (!data?.influencerUid) return null;
  return { uid: data.influencerUid };
}

// Crea un doc en referrals/{referredUid} apenas se registra alguien con un codigo valido
// -- separado de buildNewUserDoc (lib/users.ts) porque ese solo arma el UserDoc, esto es
// un doc aparte que el panel de admin lee para armar las estadisticas por influencer.
export async function createReferralRecord(params: {
  referredUid: string;
  referredEmail: string;
  referredName: string;
  influencerUid: string;
  influencerCode: string;
}): Promise<void> {
  const doc: Omit<ReferralDoc, "createdAt"> & { createdAt: FirebaseFirestore.FieldValue } = {
    referredUid: params.referredUid,
    referredEmail: params.referredEmail,
    referredName: params.referredName,
    influencerUid: params.influencerUid,
    influencerCode: params.influencerCode,
    createdAt: FieldValue.serverTimestamp(),
    hasPaid: false,
    totalPaidByReferredUsd: 0,
    totalCommissionOwedUsd: 0,
    commissionPaidOutUsd: 0,
  };
  await referralsCol.doc(params.referredUid).set(doc);
}

// Pone a un usuario existente como influencer: le asigna un codigo (unico, en una
// transaccion que revisa que el doc referral_codes/{code} todavia no exista) y marca
// role="influencer" en su propio users/{uid}. Pedido explicito del dueño: "solo tendran
// link de referido los usuarios influencer que yo haga" -- esto SOLO lo llama una accion
// del panel de admin, nunca algo que el usuario pueda disparar el mismo.
export async function promoteToInfluencer(uid: string, desiredCode: string): Promise<{ code: string } | { error: string }> {
  const code = normalizeReferralCode(desiredCode);
  if (!code) return { error: "Codigo invalido" };

  const userRef = usersCol.doc(uid);
  const codeRef = referralCodesCol.doc(code);

  try {
    await db.runTransaction(async (tx) => {
      const [userSnap, codeSnap] = await Promise.all([tx.get(userRef), tx.get(codeRef)]);
      if (!userSnap.exists) throw new Error("USER_NOT_FOUND");
      if (codeSnap.exists) throw new Error("CODE_TAKEN");
      const existing = userSnap.data() as UserDoc;
      if (existing.referralCode) throw new Error("ALREADY_INFLUENCER");

      tx.set(codeRef, { influencerUid: uid, createdAt: FieldValue.serverTimestamp() });
      tx.update(userRef, { role: "influencer", referralCode: code });
    });
    return { code };
  } catch (err) {
    const message = err instanceof Error ? err.message : "UNKNOWN";
    return { error: message };
  }
}

// El corazon de todo el sistema: registra un pago y aplica TODOS sus efectos en cadena --
// extiende la suscripcion, marca el descuento de primer pago como usado si corresponde, y
// si el pagador fue referido por alguien, actualiza el rollup de ese influencer (total
// pagado, comision debida al 10%). La llaman tres caminos: la accion manual "Registrar
// pago" del panel de admin, el webhook de NOWPayments, y el chequeo activo que hace
// /cuenta con el NP_id del redirect de vuelta del checkout (ver cuenta/actions.ts, dic
// 2026 -- el webhook para esta cuenta no llega de forma confiable). Los ultimos dos
// pueden terminar llamando esto para el MISMO pago real -- por eso params.externalPaymentId
// (el payment_id de NOWPayments) es la clave de idempotencia: si ya existe un PaymentDoc
// con ese id, no se vuelve a acreditar.
export async function recordPayment(params: {
  userId: string;
  plan: PlanKey;
  recordedBy: PaymentDoc["recordedBy"];
  externalPaymentId?: string | null;
}): Promise<{ amountUsd: number; discountApplied: boolean; alreadyRecorded: boolean }> {
  const userRef = usersCol.doc(params.userId);
  const userSnap = await userRef.get();
  if (!userSnap.exists) throw new Error("USER_NOT_FOUND");
  const user = userSnap.data() as UserDoc;

  const isReferred = !!user.referredByUid;
  const discountApplied = isReferred && !user.firstPaymentDiscountUsed;
  const amountUsd = priceForPlan(params.plan, discountApplied);

  const now = Date.now();
  const currentEndMs = user.subscriptionCurrentPeriodEnd?.toMillis() ?? 0;
  // Si todavia le queda suscripcion activa, el pago nuevo SUMA desde donde termina (no
  // desde hoy) -- asi un pago anticipado no le hace perder dias ya pagados.
  const baseMs = Math.max(now, currentEndMs);
  const newEndMs = baseMs + PLAN_DAYS[params.plan] * 24 * 60 * 60 * 1000;

  const paymentDoc: Omit<PaymentDoc, "createdAt"> & { createdAt: FirebaseFirestore.FieldValue } = {
    userId: params.userId,
    plan: params.plan,
    externalPaymentId: params.externalPaymentId ?? null,
    amountUsd,
    discountApplied,
    createdAt: FieldValue.serverTimestamp(),
    recordedBy: params.recordedBy,
  };

  // Id determinista a partir del pago real de NOWPayments (en vez de `${userId}_${now}`)
  // -- create() tira si el doc ya existe, asi que dos llamadas para el mismo pago (webhook
  // + chequeo de /cuenta disparando casi a la vez) nunca pueden acreditar dos veces aunque
  // las dos lleguen a pasar el chequeo previo de "no existe todavia".
  const paymentRef = params.externalPaymentId
    ? paymentsCol.doc(`np_${params.externalPaymentId}`)
    : paymentsCol.doc(`${params.userId}_${now}`);

  if (params.externalPaymentId) {
    const existing = await paymentRef.get();
    if (existing.exists) {
      return { amountUsd: 0, discountApplied: false, alreadyRecorded: true };
    }
    try {
      await paymentRef.create(paymentDoc);
    } catch (err) {
      const code = (err as { code?: number | string })?.code;
      if (code === 6 || code === "already-exists") {
        return { amountUsd: 0, discountApplied: false, alreadyRecorded: true };
      }
      throw err;
    }
  } else {
    await paymentRef.set(paymentDoc);
  }

  await userRef.update({
    subscriptionStatus: "active",
    subscriptionCurrentPeriodEnd: Timestamp.fromMillis(newEndMs),
    ...(discountApplied ? { firstPaymentDiscountUsed: true } : {}),
  });

  // Un correo que falla (confirmacion de pago, comision) no debe tumbar el registro del
  // pago en si -- ya se acredito la suscripcion/comision en Firestore, el usuario/
  // influencer solo se queda sin ese correo puntual.
  try {
    const confirmation = paymentConfirmationEmail(
      { name: user.name, amountUsd, periodEnd: new Date(newEndMs) },
      user.preferredLocale,
    );
    await sendMail({ to: user.email, subject: confirmation.subject, html: confirmation.html, text: confirmation.text });
  } catch (err) {
    console.error(`recordPayment: no se pudo mandar el correo de confirmacion a ${params.userId}:`, err);
  }

  if (isReferred && user.referredByUid) {
    const referralRef = referralsCol.doc(params.userId);
    let newTotalCommissionOwedUsd = 0;
    await db.runTransaction(async (tx) => {
      const snap = await tx.get(referralRef);
      if (!snap.exists) return;
      const referral = snap.data() as ReferralDoc;
      const totalPaid = round2(referral.totalPaidByReferredUsd + amountUsd);
      newTotalCommissionOwedUsd = round2(commissionForAmount(totalPaid) - referral.commissionPaidOutUsd);
      tx.update(referralRef, {
        hasPaid: true,
        totalPaidByReferredUsd: totalPaid,
        totalCommissionOwedUsd: newTotalCommissionOwedUsd,
      });
    });

    try {
      const influencerSnap = await usersCol.doc(user.referredByUid).get();
      if (influencerSnap.exists) {
        const influencer = influencerSnap.data() as UserDoc;
        const commission = commissionEarnedEmail(
          {
            influencerName: influencer.name,
            referredName: user.name,
            commissionUsd: commissionForAmount(amountUsd),
            totalOwedUsd: newTotalCommissionOwedUsd,
          },
          influencer.preferredLocale,
        );
        await sendMail({ to: influencer.email, subject: commission.subject, html: commission.html, text: commission.text });
      }
    } catch (err) {
      console.error(`recordPayment: no se pudo mandar el correo de comision al influencer ${user.referredByUid}:`, err);
    }
  }

  return { amountUsd, discountApplied, alreadyRecorded: false };
}

// Registra que el dueño ya le pago (por fuera de la app, en cripto/transferencia/lo que
// sea) una comision a un influencer por un referido puntual -- resta del saldo debido sin
// tocar el total pagado por el referido (son dos numeros separados a proposito, para que
// el panel de admin pueda mostrar ambos).
export async function markCommissionPaidOut(referredUid: string, amountUsd: number): Promise<void> {
  const referralRef = referralsCol.doc(referredUid);
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(referralRef);
    if (!snap.exists) throw new Error("REFERRAL_NOT_FOUND");
    const referral = snap.data() as ReferralDoc;
    tx.update(referralRef, {
      commissionPaidOutUsd: round2(referral.commissionPaidOutUsd + amountUsd),
      totalCommissionOwedUsd: round2(Math.max(0, referral.totalCommissionOwedUsd - amountUsd)),
    });
  });
}

// Version a nivel-influencer de lo mismo: el panel de admin muestra "cuanto le debo a X
// influencer" como un solo numero (la suma de totalCommissionOwedUsd de TODOS sus
// referidos), asi que pagarle reparte ese monto entre sus docs de referral con saldo
// pendiente (los mas viejos primero) en vez de pedirle al dueño que pague referido por
// referido. Tira error si el monto pasado es mayor a lo que de verdad se debe, para que
// nunca se registre una comision pagada de mas.
export async function markInfluencerCommissionPaid(influencerUid: string, amountUsd: number): Promise<void> {
  let remaining = round2(amountUsd);
  if (remaining <= 0) throw new Error("INVALID_AMOUNT");

  // Un solo where de igualdad (sin ordenar en la query) para no depender de que exista un
  // indice compuesto en Firestore -- se ordena/filtra en memoria, que para la cantidad de
  // referidos por influencer que maneja esta app no tiene costo real.
  const query = referralsCol.where("influencerUid", "==", influencerUid);

  await db.runTransaction(async (tx) => {
    const snap = await tx.get(query);
    const pending = snap.docs
      .filter((doc) => (doc.data() as ReferralDoc).totalCommissionOwedUsd > 0)
      .sort((a, b) => (a.data() as ReferralDoc).totalCommissionOwedUsd - (b.data() as ReferralDoc).totalCommissionOwedUsd);
    for (const doc of pending) {
      if (remaining <= 0) break;
      const referral = doc.data() as ReferralDoc;
      const take = round2(Math.min(remaining, referral.totalCommissionOwedUsd));
      tx.update(doc.ref, {
        commissionPaidOutUsd: round2(referral.commissionPaidOutUsd + take),
        totalCommissionOwedUsd: round2(referral.totalCommissionOwedUsd - take),
      });
      remaining = round2(remaining - take);
    }
    if (remaining > 0) throw new Error("AMOUNT_EXCEEDS_OWED");
  });
}
