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

// Ordena un valor recursivamente (objetos por clave, arrays elemento por elemento) --
// NECESITA ser recursivo, no solo de primer nivel. Primera version de este archivo
// ordenaba solo las claves de primer nivel (JSON.stringify(payload, Object.keys(...).sort()),
// que ademas usa el 2do argumento como allowlist, ni siquiera reordena anidado) -- corregido
// 30 nov 2026 comparando contra el codigo fuente real del SDK oficial de Node
// (github.com/NowPaymentsIO/nowpayments-sdk-nodejs, src/ipn.js) despues de que el dueño
// reporto un pago que NOWPayments marco como recibido pero nuestro sistema nunca acredito.
function sortDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortDeep);
  if (value !== null && typeof value === "object") {
    return Object.keys(value as Record<string, unknown>)
      .sort()
      .reduce<Record<string, unknown>>((acc, key) => {
        acc[key] = sortDeep((value as Record<string, unknown>)[key]);
        return acc;
      }, {});
  }
  return value;
}

// Algoritmo de firma IPN verificado contra src/ipn.js del SDK oficial: HMAC-SHA512 del
// JSON re-serializado con TODAS sus claves ordenadas recursivamente (no solo las de
// primer nivel), comparado contra el header x-nowpayments-sig (recortando espacios de
// ambos lados, igual que el SDK). Secret tambien se recorta -- un espacio de mas al
// pegarlo en .env rompe la firma en silencio.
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

  const sortedBody = JSON.stringify(sortDeep(parsed));
  const digestHex = crypto.createHmac("sha512", secret.trim()).update(sortedBody).digest("hex");

  const digestBuffer = Buffer.from(digestHex, "hex");
  const signatureBuffer = Buffer.from(signatureHeader.trim(), "hex");
  if (digestBuffer.length !== signatureBuffer.length) return false;
  return crypto.timingSafeEqual(digestBuffer, signatureBuffer);
}
