"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { usersCol, type UserDoc } from "@/lib/firebase/collections";
import { getCurrentUser } from "@/lib/firebase/session";
import { createInvoice, getPaymentStatus, parseOrderId } from "@/lib/nowpayments";
import { isValidPlan, priceForPlan } from "@/lib/pricing";
import { becomeAffiliate, linkReferralIfMissing, recordPayment, requestPayout } from "@/lib/referrals";
import { localeUrl } from "@/lib/siteUrl";
import { routing } from "@/i18n/routing";

export async function subscribeAction(formData: FormData): Promise<void> {
  const plan = String(formData.get("plan"));
  const locale = String(formData.get("locale") || routing.defaultLocale);
  // Opcional, solo tiene efecto si el usuario TODAVIA no tiene un referido vinculado (ver
  // linkReferralIfMissing) -- cubre a quien se registro sin el codigo a mano y lo consigue
  // recien ahora, al momento de pagar.
  const referralCode = String(formData.get("referralCode") || "").trim();

  const user = await getCurrentUser();
  if (!user) redirect(localeUrl("/login", locale, routing.defaultLocale));
  if (!isValidPlan(plan)) redirect(localeUrl("/cuenta", locale, routing.defaultLocale));

  if (referralCode) {
    await linkReferralIfMissing(user.uid, referralCode);
  }

  const userSnap = await usersCol.doc(user.uid).get();
  const userDoc = userSnap.data() as UserDoc | undefined;
  const discountApplied = !!userDoc?.referredByUid && !userDoc?.firstPaymentDiscountUsed;
  const amountUsd = priceForPlan(plan, discountApplied);

  const cuentaUrl = localeUrl("/cuenta", locale, routing.defaultLocale);
  const { invoiceUrl } = await createInvoice({
    amountUsd,
    orderId: `${user.uid}:${plan}:${Date.now()}`,
    orderDescription: `MIR4Hunter -- plan ${plan}`,
    successUrl: cuentaUrl,
    cancelUrl: cuentaUrl,
  });

  redirect(invoiceUrl);
}

// NOWPayments agrega "?NP_id={payment_id}" al volver al success_url del checkout -- antes
// nada leia ese parametro, asi que la unica forma de que la suscripcion se acreditara era
// esperar el webhook, que para esta cuenta confirmamos (nov/dic 2026) que no llega de
// forma confiable pese a estar bien configurado de nuestro lado. Esto es el chequeo
// activo: cuando /cuenta carga con un NP_id en la URL, le preguntamos a NOWPayments el
// estado REAL de ESE pago puntual y lo acreditamos nosotros mismos si ya esta pagado, sin
// esperar a que ellos nos avisen. Nunca tira -- si NOWPayments tarda, el id no existe
// todavia, o la API falla, se ignora en silencio y la pagina se renderiza igual (el admin
// siempre puede acreditarlo a mano como ultimo recurso).
//
// expectedUserId = el uid de QUIEN ESTA VIENDO la pagina ahora mismo (o null si no hay
// sesion). Nunca se acredita un pago cuyo order_id apunte a OTRO usuario, aunque el NP_id
// sea real y este pagado -- asi compartir/reusar este link (ej. alguien mas lo abre, o
// queda guardado en el historial del navegador) nunca puede acreditarle la suscripcion de
// otra persona a quien lo abra. Ver dudas del dueño, dic 2026: "alguien puede usar ese
// mismo link y volver premium todas las cuentas o solo tiene un solo uso?".
// Devuelve true SOLO cuando esta llamada puntual fue la que acredito el pago (para que
// /cuenta pueda mostrar el modal de "gracias por suscribirte" una sola vez, justo en el
// momento real -- no en cada visita futura a la misma URL con el mismo NP_id, que gracias
// al chequeo de idempotencia de recordPayment() ya no hace nada la segunda vez).
export async function reconcileNowPaymentsReturn(npId: string, expectedUserId: string | null): Promise<boolean> {
  try {
    const payment = await getPaymentStatus(npId);
    if (payment.status !== "paid" && payment.status !== "partially_paid") return false;

    const parsed = payment.order_id ? parseOrderId(payment.order_id) : null;
    if (!parsed) return false;
    if (!expectedUserId || parsed.userId !== expectedUserId) return false;

    const result = await recordPayment({
      userId: parsed.userId,
      plan: parsed.plan,
      recordedBy: "nowpayments",
      externalPaymentId: payment.payment_id ?? payment.id ?? npId,
    });
    return !result.alreadyRecorded;
  } catch (err) {
    console.error(`reconcileNowPaymentsReturn: no se pudo reconciliar NP_id=${npId}:`, err);
    return false;
  }
}

// El uid SIEMPRE viene de la sesion (getCurrentUser), nunca de un campo del formulario --
// asi nadie puede generarle un codigo de afiliado a otra cuenta pasando un uid ajeno.
export async function becomeAffiliateAction(formData: FormData): Promise<{ error?: string }> {
  const locale = String(formData.get("locale") || routing.defaultLocale);
  const user = await getCurrentUser();
  if (!user) return { error: "NOT_LOGGED_IN" };

  const result = await becomeAffiliate(user.uid);
  if ("error" in result) return { error: result.error };

  revalidatePath(localeUrl("/cuenta", locale, routing.defaultLocale));
  return {};
}

// Mismo cuidado: el uid viene de la sesion, no del formulario. El monto tampoco -- lo
// recalcula requestPayout server-side a partir del saldo real (ver lib/referrals.ts), el
// formulario solo manda el metodo de pago y la direccion/ID de destino.
export async function requestPayoutAction(formData: FormData): Promise<{ error?: string }> {
  const locale = String(formData.get("locale") || routing.defaultLocale);
  const user = await getCurrentUser();
  if (!user) return { error: "NOT_LOGGED_IN" };

  const method = String(formData.get("method") || "");
  const destination = String(formData.get("destination") || "");
  const result = await requestPayout(user.uid, method, destination);
  if (result.error) return { error: result.error };

  revalidatePath(localeUrl("/cuenta", locale, routing.defaultLocale));
  return {};
}
