// Fuente unica de verdad para los precios en CODIGO -- antes los $1.49/$4.99/$39.99 solo
// vivian como texto ya formateado en messages/{es,en,pt}.json (ver comentario en
// cuenta/page.tsx), sin ningun numero real para poder calcular el 10% de descuento de
// referidos ni la comision de influencer. Los textos de la pagina de Cuenta se quedan
// como estan (siguen viniendo de i18n, son solo la vidriera) -- esto es para la logica de
// pagos/referidos, que SI necesita el numero crudo.
// Un solo plan (cambio 1 dic 2026, pedido del dueño): se sacaron semanal Y anual, queda
// solo mensual. "weekly"/"annual" siguen existiendo sueltos como literales en
// PaymentDoc.plan (lib/firebase/collections.ts) para no romper el tipo de pagos viejos ya
// guardados -- PlanKey es especificamente "los planes que se pueden comprar hoy", un
// subconjunto de eso.
export type PlanKey = "monthly";

// $6 -> $2.99 (1 dic 2026, pedido del dueño: "vi a mir4collection con el premium en $4.5
// pipipipi si ponemos a $6 imposible" -- competir por debajo de ese precio). Volver a un
// precio con centavos reintroduce en teoria el mismo riesgo que motivo el redondeo a $6
// (un pago real en SHIBA marcado "parcial" por precision de centavos al convertir el
// monto) -- pero ya no es un problema real: PAID_STATUSES en
// app/api/payments/nowpayments/webhook/route.ts acredita tanto "finished" como
// "partially_paid" desde ese mismo arreglo, asi que un pago con unos centavos de
// diferencia por conversion de cripto se sigue acreditando igual.
export const PLAN_PRICES_USD: Record<PlanKey, number> = {
  monthly: 2.99,
};

// Cuantos dias extiende el plan la suscripcion al registrar un pago (ver
// lib/referrals.ts, recordPayment).
export const PLAN_DAYS: Record<PlanKey, number> = {
  monthly: 30,
};

// Auditoria de seguridad dic 2026: subscribeAction (cuenta/actions.ts) casteaba el campo
// "plan" del formulario directo `as PlanKey` sin chequear nada -- un valor inesperado
// (typo, campo manipulado) pasaba de largo hasta reventar recien adentro de priceForPlan/
// PLAN_DAYS con un undefined silencioso, en vez de fallar claro ahi mismo.
export function isValidPlan(plan: string): plan is PlanKey {
  return plan in PLAN_PRICES_USD;
}

// 10%/10% -> 20%/15% (dic 2026, pedido del dueño: "armame un buen programa de referidos
// que le venga bien tanto a los usuarios como al creador de contenido como a mi"). A
// proposito NO son el mismo numero: el descuento es UNA sola vez (ver
// firstPaymentDiscountUsed en UserDoc), mientras que la comision es RECURRENTE -- se
// recalcula en CADA pago que haga ese referido mientras siga siendo cliente, no solo el
// primero (ver recordPayment en lib/referrals.ts, usa totalPaidByReferredUsd acumulado,
// no solo el pago actual). Con eso, 15% recurrente le deja mas plata en total al
// influencer a lo largo de la vida del referido que un 20% de un solo pago, sin pegarle al
// margen del dueño todos los meses como pegaria un 20% recurrente.
export const REFERRAL_DISCOUNT_PCT = 20;
export const INFLUENCER_COMMISSION_PCT = 15;

// $3 = lo que vale 1k de Oro en el mercado de MIR4 hoy (pedido del dueño, dic 2026: "un
// minimo de pago de 3$ me parece correcto... seria como medio incentivo") -- umbral minimo
// de comision acumulada para poder pedir un pago (ver requestPayout en lib/referrals.ts).
// Evita solicitudes de centavos que no justifiquen el tiempo de revision del dueño.
export const MIN_PAYOUT_USD = 3;

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

// Precio final de un plan, con el descuento de referido aplicado o no (ver
// REFERRAL_DISCOUNT_PCT).
export function priceForPlan(plan: PlanKey, applyReferralDiscount: boolean): number {
  const base = PLAN_PRICES_USD[plan];
  return applyReferralDiscount ? round2(base * (1 - REFERRAL_DISCOUNT_PCT / 100)) : base;
}

export function commissionForAmount(amountUsd: number): number {
  return round2(amountUsd * (INFLUENCER_COMMISSION_PCT / 100));
}
