import crypto from "node:crypto";
import { SITE_URL } from "@/lib/siteUrl";

const NOWPAYMENTS_API_BASE = "https://api.nowpayments.io/v1";

export interface CreateInvoiceParams {
  amountUsd: number;
  orderId: string;
  orderDescription: string;
  successUrl: string;
  cancelUrl: string;
}

// Checkout alojado por NOWPayments (no construimos UI de pago propia) -- el usuario
// termina en invoice_url, paga ahi, y NOWPayments nos avisa por IPN (ver
// app/api/payments/nowpayments/webhook/route.ts). Detalles de la API confirmados via
// wrappers de terceros, no la doc oficial (no fue posible acceder en nov 2026) --
// verificar contra la cuenta real antes de ir a produccion.
export async function createInvoice(params: CreateInvoiceParams): Promise<{ invoiceUrl: string }> {
  const apiKey = process.env.NOWPAYMENTS_API_KEY;
  if (!apiKey) throw new Error("Falta NOWPAYMENTS_API_KEY");

  const res = await fetch(`${NOWPAYMENTS_API_BASE}/invoice`, {
    method: "POST",
    headers: { "x-api-key": apiKey, "Content-Type": "application/json" },
    body: JSON.stringify({
      price_amount: params.amountUsd,
      price_currency: "usd",
      order_id: params.orderId,
      order_description: params.orderDescription,
      ipn_callback_url: `${SITE_URL}/api/payments/nowpayments/webhook`,
      success_url: params.successUrl,
      cancel_url: params.cancelUrl,
    }),
  });

  if (!res.ok) {
    throw new Error(`NOWPayments /invoice fallo (${res.status}): ${await res.text()}`);
  }
  const data = (await res.json()) as { invoice_url?: string };
  if (!data.invoice_url) throw new Error("NOWPayments no devolvio invoice_url");
  return { invoiceUrl: data.invoice_url };
}

// Algoritmo de firma IPN: HMAC-SHA512 del body con sus claves de primer nivel ordenadas
// alfabeticamente (JSON.stringify(payload, Object.keys(payload).sort())), comparado contra
// el header x-nowpayments-sig. Hay que operar sobre el texto crudo del request (nunca
// Request.json() antes de verificar) porque re-serializar sin orden fijo puede dar un hash
// distinto -- ver comentario en el route handler que llama a esto.
export function verifyIpnSignature(rawBody: string, signatureHeader: string | null): boolean {
  const secret = process.env.NOWPAYMENTS_IPN_SECRET;
  if (!signatureHeader || !secret) return false;

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return false;
  }
  if (typeof parsed !== "object" || parsed === null) return false;

  const sortedBody = JSON.stringify(parsed, Object.keys(parsed as Record<string, unknown>).sort());
  const digestHex = crypto.createHmac("sha512", secret).update(sortedBody).digest("hex");

  const digestBuffer = Buffer.from(digestHex, "hex");
  const signatureBuffer = Buffer.from(signatureHeader, "hex");
  if (digestBuffer.length !== signatureBuffer.length) return false;
  return crypto.timingSafeEqual(digestBuffer, signatureBuffer);
}
