import { NextResponse } from "next/server";
import { verifyIpnSignature } from "@/lib/nowpayments";
import type { PlanKey } from "@/lib/pricing";
import { recordPayment } from "@/lib/referrals";

export const runtime = "nodejs";

// order_id lo armamos nosotros al crear la invoice (ver cuenta/actions.ts) como
// "{uid}:{plan}:{nonce}" -- ":" nunca aparece en un uid de Firebase Auth, asi que separar
// por el primer y segundo ":" es seguro.
function parseOrderId(orderId: string): { userId: string; plan: PlanKey } | null {
  const [userId, plan] = orderId.split(":");
  if (!userId || (plan !== "weekly" && plan !== "monthly")) return null;
  return { userId, plan };
}

export async function POST(request: Request) {
  // Texto crudo, nunca request.json() -- la firma se calcula sobre el body tal cual llego,
  // re-serializarlo antes de verificar puede dar un hash distinto al que mando NOWPayments.
  const rawBody = await request.text();
  const signature = request.headers.get("x-nowpayments-sig");

  if (!verifyIpnSignature(rawBody, signature)) {
    return NextResponse.json({ error: "firma invalida" }, { status: 401 });
  }

  const payload = JSON.parse(rawBody) as { payment_status?: string; order_id?: string };

  // Progresion real: waiting -> confirming -> confirmed -> sending -> finished. Tambien se
  // acredita en "partially_paid" a proposito (cambio 30 nov 2026, caso real del dueño): un
  // pago en SHIBA quedo marcado como parcial por una diferencia de fracciones de centavo
  // (precision/redondeo del token, no que el cliente haya pagado de menos a proposito) y
  // el plan nunca se acredito aunque el dueño lo "acepto" manualmente del lado de
  // NOWPayments -- esa aceptacion NO manda un IPN nuevo con "finished", asi que confiar
  // solo en "finished" deja a cualquier pago con polvo de redondeo sin acreditar para
  // siempre. Es un producto de $2-$6/semana-mes: el costo de perseguir una diferencia de
  // centesimos de centavo (soporte, cliente perdido) es mayor que el riesgo de aceptar un
  // pago "parcial" que en la practica casi siempre es dust de conversion, no fraude real.
  const PAID_STATUSES = new Set(["finished", "partially_paid"]);
  if (!payload.payment_status || !PAID_STATUSES.has(payload.payment_status)) {
    return NextResponse.json({ ok: true, ignored: payload.payment_status ?? null });
  }

  const parsed = payload.order_id ? parseOrderId(payload.order_id) : null;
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
    console.error(`webhook/nowpayments: recordPayment fallo para order_id=${payload.order_id}:`, err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error desconocido registrando el pago" },
      { status: 500 },
    );
  }
  return NextResponse.json({ ok: true });
}
