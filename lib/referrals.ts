import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { db } from "@/lib/firebase/admin";
import {
  paymentsCol,
  payoutRequestsCol,
  referralCodesCol,
  referralsCol,
  usersCol,
  type PaymentDoc,
  type PayoutMethod,
  type PayoutRequestDoc,
  type ReferralDoc,
  type UserDoc,
} from "@/lib/firebase/collections";
import { commissionForAmount, MIN_PAYOUT_USD, PLAN_DAYS, priceForPlan, round2, type PlanKey } from "@/lib/pricing";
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

// Antes el codigo de referido SOLO se podia cargar en el formulario de registro -- si el
// usuario se registraba sin tenerlo a mano (ej. todavia no conocia al influencer) quedaba
// sin vincular PARA SIEMPRE, sin forma de aplicar el descuento de referido ni generarle
// comision a nadie mas adelante. Pedido del dueño, dic 2026: "eso es clave tambien".
// Esto es el mismo flujo de alta de referido (resolveReferralCode + createReferralRecord)
// pero llamado desde subscribeAction (ver cuenta/actions.ts) en vez de desde el registro --
// solo actua si el usuario TODAVIA no tiene referredByUid (una sola vez, nunca pisa un
// vinculo ya existente). Un codigo invalido/vacio simplemente no hace nada -- no bloquea
// el pago por un typo en un campo opcional, el usuario sigue a la pasarela igual.
export async function linkReferralIfMissing(userId: string, rawCode: string): Promise<void> {
  const code = normalizeReferralCode(rawCode);
  if (!code) return;

  const userRef = usersCol.doc(userId);
  const userSnap = await userRef.get();
  if (!userSnap.exists) return;
  const user = userSnap.data() as UserDoc;
  if (user.referredByUid) return; // ya vinculado, no se pisa

  const influencer = await resolveReferralCode(code);
  if (!influencer || influencer.uid === userId) return; // codigo invalido o auto-referido

  await userRef.update({ referredByCode: code, referredByUid: influencer.uid });
  await createReferralRecord({
    referredUid: userId,
    referredEmail: user.email,
    referredName: user.name,
    influencerUid: influencer.uid,
    influencerCode: code,
  });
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

// Alta de afiliado SELF-SERVICE (pedido del dueño, dic 2026: abrir el ecosistema de
// referidos a cualquier usuario, no solo a los influencers que el promueve a mano desde
// /admin -- ver promoteToInfluencer arriba, que sigue existiendo tal cual para ese caso).
// Reusa la misma transaccion/unicidad de codigo que promoteToInfluencer; si el codigo
// sugerido (a partir del nombre) ya esta tomado, reintenta con un sufijo numerico random en
// vez de fallarle al usuario con un error que no puede resolver el solo.
export async function becomeAffiliate(uid: string): Promise<{ code: string } | { error: string }> {
  const userRef = usersCol.doc(uid);
  const snap = await userRef.get();
  if (!snap.exists) return { error: "USER_NOT_FOUND" };
  const user = snap.data() as UserDoc;
  if (user.referralCode) return { code: user.referralCode }; // ya es afiliado, no hace nada

  const base = suggestReferralCode(user.name || user.email);
  for (let attempt = 0; attempt < 5; attempt++) {
    const candidate = attempt === 0 ? base : `${base}${Math.floor(1000 + Math.random() * 9000)}`;
    const result = await promoteToInfluencer(uid, candidate);
    if (!("error" in result)) return result;
    if (result.error !== "CODE_TAKEN") return result;
  }
  return { error: "CODE_TAKEN" };
}

// El corazon de todo el sistema: registra un pago y aplica TODOS sus efectos en cadena --
// extiende la suscripcion, marca el descuento de primer pago como usado si corresponde, y
// si el pagador fue referido por alguien, actualiza el rollup de ese influencer (total
// pagado, comision debida segun INFLUENCER_COMMISSION_PCT). La llaman tres caminos: la accion manual "Registrar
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
  const now = Date.now();

  // Id determinista a partir del pago real de NOWPayments (en vez de `${userId}_${now}`)
  // -- esto YA evita que el mismo pago real se acredite dos veces (el chequeo de abajo
  // adentro de la transaccion corta en seco si este doc ya existe).
  const paymentRef = params.externalPaymentId
    ? paymentsCol.doc(`np_${params.externalPaymentId}`)
    : paymentsCol.doc(`${params.userId}_${now}`);

  // Auditoria de seguridad dic 2026: leer el usuario suelto (sin transaccion) y recien
  // despues escribir dejaba una ventana real -- DOS pagos reales DISTINTOS para el mismo
  // usuario llegando casi juntos (ej. dos checkouts de NOWPayments abiertos a la vez)
  // podian leer los dos el mismo firstPaymentDiscountUsed:false viejo (aplicando el
  // descuento de referido dos veces) y pisarse el subscriptionCurrentPeriodEnd uno al otro
  // (ultima escritura gana, perdiendo la extension de dias del otro pago). Todo el
  // leer+decidir+escribir ahora vive en una sola transaccion de Firestore.
  let user!: UserDoc;
  let isReferred = false;
  let discountApplied = false;
  let amountUsd = 0;
  let newEndMs = 0;
  let alreadyRecorded = false;

  await db.runTransaction(async (tx) => {
    const [userSnap, paymentSnap] = await Promise.all([tx.get(userRef), tx.get(paymentRef)]);
    if (!userSnap.exists) throw new Error("USER_NOT_FOUND");
    if (paymentSnap.exists) {
      alreadyRecorded = true;
      return;
    }

    user = userSnap.data() as UserDoc;
    isReferred = !!user.referredByUid;
    discountApplied = isReferred && !user.firstPaymentDiscountUsed;
    amountUsd = priceForPlan(params.plan, discountApplied);

    const currentEndMs = user.subscriptionCurrentPeriodEnd?.toMillis() ?? 0;
    // Si todavia le queda suscripcion activa, el pago nuevo SUMA desde donde termina (no
    // desde hoy) -- asi un pago anticipado no le hace perder dias ya pagados.
    const baseMs = Math.max(now, currentEndMs);
    newEndMs = baseMs + PLAN_DAYS[params.plan] * 24 * 60 * 60 * 1000;

    const paymentDoc: Omit<PaymentDoc, "createdAt"> & { createdAt: FirebaseFirestore.FieldValue } = {
      userId: params.userId,
      plan: params.plan,
      externalPaymentId: params.externalPaymentId ?? null,
      amountUsd,
      discountApplied,
      createdAt: FieldValue.serverTimestamp(),
      recordedBy: params.recordedBy,
    };
    tx.set(paymentRef, paymentDoc);
    tx.update(userRef, {
      subscriptionStatus: "active",
      subscriptionCurrentPeriodEnd: Timestamp.fromMillis(newEndMs),
      // Se resetea en CADA pago -- este periodo nuevo todavia no gasto su propio
      // recordatorio de vencimiento (ver sendRenewalReminders en lib/subscriptions.ts).
      renewalReminderSentAt: null,
      ...(discountApplied ? { firstPaymentDiscountUsed: true } : {}),
    });
  });

  if (alreadyRecorded) {
    return { amountUsd: 0, discountApplied: false, alreadyRecorded: true };
  }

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

// Lectura simple (sin transaccion) del mismo total que arma markInfluencerCommissionPaid --
// la usa Cuenta/page.tsx para mostrarle al propio afiliado cuanto tiene acumulado, y
// requestPayout (abajo) para validar el minimo antes de crear la solicitud.
export async function totalOwedForInfluencer(influencerUid: string): Promise<number> {
  const snap = await referralsCol.where("influencerUid", "==", influencerUid).get();
  return round2(snap.docs.reduce((sum, doc) => sum + (doc.data() as ReferralDoc).totalCommissionOwedUsd, 0));
}

// Formato esperado de la direccion/ID segun el metodo de pago (pedido del dueño, dic 2026:
// "los usuarios para los pagos deben poner una direccion de deposito de USDT en la RED BSC
// o una direccion de WEMIX en la RED de wemix o en su efecto un BINANCE ID" -- exactamente
// estas 3 opciones). USDT-BSC y WEMIX son ambas redes compatibles con EVM, asi que las
// direcciones tienen el mismo formato "0x" + 40 hex; Binance ID es un identificador
// numerico. Validar el formato server-side (nunca solo en el form) es parte de la
// seguridad pedida -- "mano dura" -- para este sistema: una direccion con formato invalido
// ni siquiera llega a crear la solicitud.
const PAYOUT_DESTINATION_PATTERNS: Record<PayoutMethod, RegExp> = {
  usdt_bsc: /^0x[a-fA-F0-9]{40}$/,
  wemix: /^0x[a-fA-F0-9]{40}$/,
  binance_id: /^\d{6,12}$/,
};

function isValidPayoutMethod(method: string): method is PayoutMethod {
  return method === "usdt_bsc" || method === "wemix" || method === "binance_id";
}

// Crea una solicitud de pago -- reemplaza el flujo anterior de "nos vamos a poner en
// contacto para coordinar el pago" por algo que el afiliado dispara el mismo y el dueño
// revisa/aprueba desde /admin (pedido explicito: "en vez de 100% automatico que estos pagos
// vayan al panel admin para revision", con un SLA de 24-48hs que se le muestra al usuario).
// "amountUsd" SIEMPRE se recalcula aca server-side a partir de totalOwedForInfluencer --
// nunca se confia en un monto que venga del formulario, justamente para que nadie pueda
// pedir mas de lo que de verdad se le debe (pedido del dueño: "que no haya alguien haciendo
// algun fraude").
export async function requestPayout(
  uid: string,
  rawMethod: string,
  rawDestination: string,
): Promise<{ error?: string; amountUsd?: number }> {
  if (!isValidPayoutMethod(rawMethod)) return { error: "INVALID_METHOD" };
  const destination = rawDestination.trim();
  if (!PAYOUT_DESTINATION_PATTERNS[rawMethod].test(destination)) return { error: "INVALID_DESTINATION" };

  const amountUsd = await totalOwedForInfluencer(uid);
  if (amountUsd < MIN_PAYOUT_USD) return { error: "BELOW_MINIMUM" };

  // Chequeo + alta dentro de UNA transaccion (antes eran dos llamadas sueltas: un .get() y
  // despues un .add()) -- auditoria de seguridad dic 2026 encontro que dos solicitudes
  // casi simultaneas (doble click, dos pestañas) podian pasar las dos el chequeo de "no hay
  // pendiente" antes de que cualquiera de las dos llegara a crear la suya, dejando DOS filas
  // "pending" del mismo saldo. Una query dentro de una transaccion de Firestore entra en su
  // read-set: si la transaccion A ya creo la fila pendiente cuando la transaccion B intenta
  // confirmar, la query de B ya no viene vacia y Firestore reintenta/aborta sola -- sin esto,
  // ninguna de las dos lecturas se enterava de la otra a tiempo.
  const pendingQuery = payoutRequestsCol.where("uid", "==", uid).where("status", "==", "pending");
  try {
    await db.runTransaction(async (tx) => {
      const existing = await tx.get(pendingQuery);
      if (!existing.empty) throw new Error("ALREADY_PENDING");

      const doc: Omit<PayoutRequestDoc, "requestedAt"> & { requestedAt: FirebaseFirestore.FieldValue } = {
        uid,
        amountUsd,
        method: rawMethod,
        destination,
        status: "pending",
        requestedAt: FieldValue.serverTimestamp(),
        reviewedAt: null,
        reviewedBy: null,
        rejectionReason: null,
      };
      tx.set(payoutRequestsCol.doc(), doc);
    });
  } catch (err) {
    if (err instanceof Error && err.message === "ALREADY_PENDING") return { error: "ALREADY_PENDING" };
    throw err;
  }
  return { amountUsd };
}

// La propia solicitud pendiente del afiliado (si tiene una) -- Cuenta/page.tsx la usa para
// mostrar "tu solicitud de $X esta en revision" en vez del formulario para pedir otra.
export async function getPendingPayoutRequest(uid: string): Promise<(PayoutRequestDoc & { id: string }) | null> {
  const snap = await payoutRequestsCol.where("uid", "==", uid).where("status", "==", "pending").limit(1).get();
  if (snap.empty) return null;
  return { id: snap.docs[0].id, ...(snap.docs[0].data() as PayoutRequestDoc) };
}

// Aprobar = el dueño YA le mando la plata por fuera de la app (a la direccion/Binance ID de
// la solicitud) y confirma aca -- reusa markInfluencerCommissionPaid para descontar del
// saldo debido, asi que si el saldo real hoy es menor al de la foto (ej. ya se le pago algo
// de otra forma mientras tanto) esto tira AMOUNT_EXCEEDS_OWED en vez de descontar de mas.
export async function approvePayoutRequest(requestId: string): Promise<{ error?: string }> {
  const ref = payoutRequestsCol.doc(requestId);
  const snap = await ref.get();
  if (!snap.exists) return { error: "NOT_FOUND" };
  const request = snap.data() as PayoutRequestDoc;
  if (request.status !== "pending") return { error: "NOT_PENDING" };

  try {
    await markInfluencerCommissionPaid(request.uid, request.amountUsd);
  } catch (err) {
    return { error: err instanceof Error ? err.message : "UNKNOWN" };
  }

  await ref.update({ status: "paid", reviewedAt: FieldValue.serverTimestamp(), reviewedBy: "admin" });
  return {};
}

// Rechazar NO toca totalCommissionOwedUsd -- el saldo se lo sigue debiendo, solo que esta
// solicitud puntual (ej. datos de wallet sospechosos, o lo que sea que motive la revision
// manual) no se procesa. El afiliado puede volver a pedirlo despues con datos correctos.
export async function rejectPayoutRequest(requestId: string, reason: string): Promise<{ error?: string }> {
  const ref = payoutRequestsCol.doc(requestId);
  const snap = await ref.get();
  if (!snap.exists) return { error: "NOT_FOUND" };
  const request = snap.data() as PayoutRequestDoc;
  if (request.status !== "pending") return { error: "NOT_PENDING" };

  await ref.update({
    status: "rejected",
    reviewedAt: FieldValue.serverTimestamp(),
    reviewedBy: "admin",
    rejectionReason: reason.trim().slice(0, 500) || null,
  });
  return {};
}
