import { NowPaymentsSDK, type Payment, type CheckoutSession } from "@nowpaymentsio/nowpayments-sdk-nodejs";
import { SITE_URL } from "@/lib/siteUrl";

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
