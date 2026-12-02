import { NextResponse } from "next/server";
import { expireOverdueSubscriptions, sendRenewalReminders } from "@/lib/subscriptions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Subido al doble (60s -> 120s) dic 2026, junto con el resto de los crons, al confirmar
// Vercel Pro -- este cron no esta chunkeado (no tiene presupuesto interno propio), pero el
// margen extra no hace falta que le falte a este tampoco.
export const maxDuration = 120;

function isAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return true;
  const auth = request.headers.get("authorization");
  return auth === `Bearer ${secret}`;
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const expired = await expireOverdueSubscriptions();
    // Recordatorio ANTES del vencimiento (ver sendRenewalReminders en lib/subscriptions.ts)
    // -- corre despues de expireOverdueSubscriptions para que una cuenta que vencio justo
    // en esta misma corrida no reciba las dos cosas a la vez (ya cae en la rama "vencida"
    // antes de llegar aca, periodEndMs <= now).
    const reminders = await sendRenewalReminders();
    return NextResponse.json({ ok: true, expired, reminders });
  } catch (err) {
    console.error("cron/subscription-expiry: error corriendo expireOverdueSubscriptions/sendRenewalReminders:", err);
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Error desconocido" },
      { status: 500 },
    );
  }
}
