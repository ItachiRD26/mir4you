import { NowPaymentsSDK, type Payment, type CheckoutSession } from "@nowpaymentsio/nowpayments-sdk-nodejs";
import { SITE_URL } from "@/lib/siteUrl";
import type { PlanKey } from "@/lib/pricing";

// Migrado al SDK oficial (1 dic 2026) -- antes esto llamaba /v1/invoice a mano con fetch y
// reimplementaba la firma IPN a ojo (dos veces, la primera version ni siquiera ordenaba
// bien las claves anidadas). El SDK (github.com/NowPaymentsIO/nowpayments-sdk-nodejs) lo
// hace todo correcto de fabrica y se mantiene al dia con su API sola, sin que tengamos que
// perseguir cambios de formato a mano.
let sdk: NowPaymentsSDK | null = null;

function getSdk(): NowPaymentsSDK {
  if (sdk) return sdk;
  const apiKey = process.env.NOWPAYMENTS_API_KEY;
  const ipnSecret = process.env.NOWPAYMENTS_IPN_SECRET;
  if (!apiKey || !ipnSecret) {
    throw new Error("Faltan NOWPAYMENTS_API_KEY / NOWPAYMENTS_IPN_SECRET");
  }
  sdk = new NowPaymentsSDK({
    apiKey,
    ipnSecret,
    ipnCallbackUrl: `${SITE_URL}/api/payments/nowpayments/webhook`,
  });
  return sdk;
}

export interface CreateInvoiceParams {
  amountUsd: number;
  orderId: string;
  orderDescription: string;
  successUrl: string;
  cancelUrl: string;
}

// Checkout alojado por NOWPayments (no construimos UI de pago propia) -- el usuario
// termina en invoice_url, paga ahi, y NOWPayments nos avisa por IPN (ver
// app/api/payments/nowpayments/webhook/route.ts).
export async function createInvoice(params: CreateInvoiceParams): Promise<{ invoiceUrl: string }> {
  const checkout: CheckoutSession = await getSdk().createCheckout({
    amount: params.amountUsd,
    currency: "usd",
    orderId: params.orderId,
    description: params.orderDescription,
    successUrl: params.successUrl,
    cancelUrl: params.cancelUrl,
  });

  const invoiceUrl = checkout.invoice_url ?? checkout.invoiceUrl ?? checkout.checkoutUrl;
  if (!invoiceUrl) throw new Error("NOWPayments no devolvio invoice_url");
  return { invoiceUrl };
}

// order_id lo armamos nosotros al crear la invoice (ver cuenta/actions.ts) como
// "{uid}:{plan}:{nonce}" -- ":" nunca aparece en un uid de Firebase Auth, asi que separar
// por el primer y segundo ":" es seguro. Compartido entre el webhook y el chequeo activo
// por NP_id (ver cuenta/actions.ts) para que los dos interpreten el mismo order_id exactamente igual.
export function parseOrderId(orderId: string): { userId: string; plan: PlanKey } | null {
  const [userId, plan] = orderId.split(":");
  if (!userId || plan !== "monthly") return null;
  return { userId, plan };
}

// Consulta directa a NOWPayments por el estado ACTUAL de un pago puntual -- a diferencia
// del webhook (que depende de que NOWPayments nos avise, y para esta cuenta confirmamos
// que no llega de forma confiable), esto lo llamamos nosotros activamente cuando el
// usuario vuelve del checkout (ver cuenta/actions.ts, el NP_id que NOWPayments agrega al
// success_url es el payment_id). Tira si el id no existe o la API falla -- el caller
// decide que hacer (en nuestro caso, ignorar en silencio y confiar en que el admin lo
// pueda acreditar a mano si hace falta).
export async function getPaymentStatus(paymentId: string): Promise<Payment> {
  return getSdk().getPaymentStatus(paymentId);
}

export type PaymentStatusChangedEvent = { type: "payment.status_changed"; payment: Payment };

// sdk.parseWebhook verifica x-nowpayments-sig (HMAC-SHA512 con sort recursivo de claves,
// el mismo algoritmo real que antes reimplementamos a mano) y normaliza el payload crudo
// de NOWPayments a su propio enum de status (payment.status: "paid"/"partially_paid"/etc,
// distinto de payment.payment_status que es el string crudo "finished"/etc). Tira si la
// firma no es valida o el payload no se puede interpretar -- el caller decide que hacer
// con eso.
export function verifyAndParseWebhook(payload: Record<string, unknown>, signature: string) {
  return getSdk().parseWebhook(payload, signature);
}
