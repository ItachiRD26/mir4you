import { NextResponse } from "next/server";
import { backfillDetails } from "@/lib/engine/detailBackfill";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Mismo margen que catalog-scan (ver ese route.ts) -- backfillDetails tiene su propio
// presupuesto interno (ver DEFAULT_BUDGET_MS en lib/engine/detailBackfill.ts), esto solo
// le da aire a Vercel para no cortar a mitad de un analyzeCharacter en curso. Subido al
// doble (60s -> 120s) dic 2026, junto con el resto de los crons, al confirmar Vercel Pro.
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
    const summary = await backfillDetails();
    return NextResponse.json({ ok: true, ...summary });
  } catch (err) {
    console.error("cron/detail-backfill: error corriendo backfillDetails:", err);
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Error desconocido" },
      { status: 500 },
    );
  }
}
