import { NextResponse } from "next/server";
import { runAlertScan } from "@/lib/alerts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// runAlertScan tiene su propio presupuesto interno (ver RUN_BUDGET_MS en lib/alerts.ts) --
// mismo margen que catalog-scan/detail-backfill, le da aire a Vercel para no cortar a
// mitad de un sendMail/batch.commit en curso. Subido al doble (60s -> 120s) dic 2026, junto
// con el resto de los crons, al confirmar Vercel Pro.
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
    const summary = await runAlertScan();
    return NextResponse.json({ ok: true, ...summary });
  } catch (err) {
    console.error("cron/alert-scan: error corriendo runAlertScan:", err);
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Error desconocido" },
      { status: 500 },
    );
  }
}
