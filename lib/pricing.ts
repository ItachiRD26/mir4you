// Fuente unica de verdad para los precios en CODIGO -- antes los $1.49/$4.99/$39.99 solo
// vivian como texto ya formateado en messages/{es,en,pt}.json (ver comentario en
// cuenta/page.tsx), sin ningun numero real para poder calcular el 10% de descuento de
// referidos ni la comision de influencer. Los textos de la pagina de Cuenta se quedan
// como estan (siguen viniendo de i18n, son solo la vidriera) -- esto es para la logica de
// pagos/referidos, que SI necesita el numero crudo.
export type PlanKey = "weekly" | "monthly";

// Precios redondeados a numeros enteros (cambio 30 nov 2026, pedido del dueño) -- antes
// $1.49/$4.99 con centavos, pero un pago real en SHIBA quedo marcado como "parcial" por
// una diferencia de fracciones de centavo (precision del token al convertir el monto
// exacto). Montos redondos no eliminan el problema de raiz (la conversion a cripto sigue
// teniendo decimales de todas formas), pero la causa real ya se arreglo aparte -- ver
// PAID_STATUSES en app/api/payments/nowpayments/webhook/route.ts (ahora tambien acredita
// "partially_paid", no solo "finished"). El plan anual se saco del todo (mismo pedido):
// menos friccion/riesgo de este mismo problema en un pago mas grande, y simplifica la
// pagina de Cuenta a 2 opciones en vez de 3.
export const PLAN_PRICES_USD: Record<PlanKey, number> = {
  weekly: 2,
  monthly: 6,
};

// Cuantos dias extiende cada plan la suscripcion al registrar un pago (ver
// lib/referrals.ts, recordPayment).
export const PLAN_DAYS: Record<PlanKey, number> = {
  weekly: 7,
  monthly: 30,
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
