import { NextResponse } from "next/server";
import { backfillDetails } from "@/lib/engine/detailBackfill";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Mismo margen que catalog-scan (ver ese route.ts) -- backfillDetails tiene su propio
// presupuesto interno de 45s, esto solo le da aire a Vercel para no cortar a mitad de un
// analyzeCharacter en curso.
export const maxDuration = 60;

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
