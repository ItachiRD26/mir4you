// Fuente unica de verdad para los precios en CODIGO -- antes los $1.49/$4.99/$39.99 solo
// vivian como texto ya formateado en messages/{es,en,pt}.json (ver comentario en
// cuenta/page.tsx), sin ningun numero real para poder calcular el 10% de descuento de
// referidos ni la comision de influencer. Los textos de la pagina de Cuenta se quedan
// como estan (siguen viniendo de i18n, son solo la vidriera) -- esto es para la logica de
// pagos/referidos, que SI necesita el numero crudo.
export type PlanKey = "weekly" | "monthly" | "annual";

// Precios confirmados por el dueño (2026-11-20): semanal $1.49, mensual $4.99, anual
// $39.99. Mismos valores que ya estaban en messages/*.json -- si el dueño cambia un
// precio, hay que tocar ambos lados (esto y las traducciones) hasta que se unifique en
// una sola fuente.
export const PLAN_PRICES_USD: Record<PlanKey, number> = {
  weekly: 1.49,
  monthly: 4.99,
  annual: 39.99,
};

// Cuantos dias extiende cada plan la suscripcion al registrar un pago (ver
// lib/referrals.ts, recordPayment).
export const PLAN_DAYS: Record<PlanKey, number> = {
  weekly: 7,
  monthly: 30,
  annual: 365,
};

// Pedido explicito del dueño, nov 2026: "los usuarios normales que entren con el link
// tendran un 10% de descuento en el primer mes" / "a los influencers les dare un 10% de
// lo que pague cada referido".
export const REFERRAL_DISCOUNT_PCT = 10;
export const INFLUENCER_COMMISSION_PCT = 10;

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

// Precio final de un plan, con el 10% de descuento de referido aplicado o no.
export function priceForPlan(plan: PlanKey, applyReferralDiscount: boolean): number {
  const base = PLAN_PRICES_USD[plan];
  return applyReferralDiscount ? round2(base * (1 - REFERRAL_DISCOUNT_PCT / 100)) : base;
}

export function commissionForAmount(amountUsd: number): number {
  return round2(amountUsd * (INFLUENCER_COMMISSION_PCT / 100));
}
