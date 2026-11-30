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
  if (!userId || (plan !== "weekly" && plan !== "monthly" && plan !== "annual")) return null;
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

  // Progresion real: waiting -> confirming -> confirmed -> sending -> finished. Solo
  // "finished" significa "plata recibida de verdad" -- cualquier otro estado (incluido
  // partially_paid/failed/refunded/expired) no debe dar acceso.
  if (payload.payment_status !== "finished") {
    return NextResponse.json({ ok: true, ignored: payload.payment_status ?? null });
  }

  const parsed = payload.order_id ? parseOrderId(payload.order_id) : null;
  if (!parsed) {
    return NextResponse.json({ error: "order_id invalido o no reconocido" }, { status: 400 });
  }

  await recordPayment({ userId: parsed.userId, plan: parsed.plan, recordedBy: "nowpayments" });
  return NextResponse.json({ ok: true });
}
