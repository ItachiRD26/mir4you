import { SDK_PAYMENT_STATUSES, type PaymentStatus } from "@nowpaymentsio/nowpayments-sdk-nodejs";
import { NextResponse } from "next/server";
import { verifyAndParseWebhook } from "@/lib/nowpayments";
import type { PlanKey } from "@/lib/pricing";
import { recordPayment } from "@/lib/referrals";

export const runtime = "nodejs";

// order_id lo armamos nosotros al crear la invoice (ver cuenta/actions.ts) como
// "{uid}:{plan}:{nonce}" -- ":" nunca aparece en un uid de Firebase Auth, asi que separar
// por el primer y segundo ":" es seguro.
function parseOrderId(orderId: string): { userId: string; plan: PlanKey } | null {
  const [userId, plan] = orderId.split(":");
  if (!userId || plan !== "monthly") return null;
  return { userId, plan };
}

// Tambien se acredita en "partially_paid" a proposito (cambio 30 nov 2026, caso real del
// dueño): un pago en SHIBA quedo marcado como parcial por una diferencia de fracciones de
// centavo (precision/redondeo del token, no que el cliente haya pagado de menos a
// proposito) y el plan nunca se acredito aunque el dueño lo "acepto" manualmente del lado
// de NOWPayments -- esa aceptacion NO manda un IPN nuevo marcandolo pagado del todo, asi
// que confiar solo en el pago completo deja a cualquier pago con polvo de redondeo sin
// acreditar para siempre. Es un producto de $2-$6/semana-mes: el costo de perseguir una
// diferencia de centesimos de centavo (soporte, cliente perdido) es mayor que el riesgo de
// aceptar un pago "parcial" que en la practica casi siempre es dust de conversion, no
// fraude real.
const PAID_STATUSES = new Set<PaymentStatus>([SDK_PAYMENT_STATUSES.PAID, SDK_PAYMENT_STATUSES.PARTIALLY_PAID]);

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const signature = request.headers.get("x-nowpayments-sig") ?? "";
  if (!body) {
    return NextResponse.json({ error: "body invalido" }, { status: 400 });
  }

  let event;
  try {
    // verifica x-nowpayments-sig (HMAC-SHA512, sort recursivo de claves) y normaliza el
    // payload crudo -- tira si la firma no es valida o el payload no se puede interpretar.
    event = verifyAndParseWebhook(body, signature);
  } catch (err) {
    console.error("webhook/nowpayments: firma invalida o payload malformado:", err);
    return NextResponse.json({ error: "firma invalida" }, { status: 401 });
  }

  if (event.type !== "payment.status_changed") {
    return NextResponse.json({ ok: true, ignored: event.type });
  }

  const { payment } = event;
  if (!PAID_STATUSES.has(payment.status)) {
    return NextResponse.json({ ok: true, ignored: payment.status });
  }

  const parsed = payment.order_id ? parseOrderId(payment.order_id) : null;
  if (!parsed) {
    return NextResponse.json({ error: "order_id invalido o no reconocido" }, { status: 400 });
  }

  try {
    await recordPayment({ userId: parsed.userId, plan: parsed.plan, recordedBy: "nowpayments" });
  } catch (err) {
    // Bug real encontrado 1 dic 2026: esto no tenia try/catch -- un recordPayment() que
    // tira (ej. usuario no encontrado) quedaba como una excepcion sin manejar, Next
    // devolvia un 500 generico SIN body. NOWPayments reintenta un IPN que respondio con
    // error, asi que un error nuestro bien logueado (en vez de un 500 mudo) le da mas
    // chance de que el reintento la proxima vez si funcione.
    console.error(`webhook/nowpayments: recordPayment fallo para order_id=${payment.order_id}:`, err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error desconocido registrando el pago" },
      { status: 500 },
    );
  }
  return NextResponse.json({ ok: true });
}
