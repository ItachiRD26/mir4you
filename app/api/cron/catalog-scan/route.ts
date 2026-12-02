import { NextResponse } from "next/server";
import { scanFullCatalog } from "@/lib/engine/catalogScan";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Vercel Cron invoca esta ruta cada 10 minutos (ver vercel.json en la raiz). Se deja
// margen real bajo el tope de duracion de la plataforma para que scanFullCatalog (budget
// interno, ver DEFAULT_BUDGET_MS en lib/engine/catalogScan.ts) siempre tenga tiempo de
// persistir job_state antes de que el propio Vercel corte la invocacion. Subido al doble
// (60s -> 120s) dic 2026 al confirmar que el proyecto esta en Vercel Pro (permite hasta
// 300s) -- antes estaba tope en 60s porque ese es el limite real del plan Hobby.
export const maxDuration = 120;

// Vercel manda este header solo EL MISMO vercel que configura el cron (no viene de un
// request externo cualquiera) -- confirmado en la documentacion de Vercel Cron: cuando el
// proyecto tiene CRON_SECRET configurado en las env vars, Vercel agrega automaticamente
// "Authorization: Bearer <CRON_SECRET>" a cada invocacion programada. Sin CRON_SECRET
// configurado (ej. en desarrollo local, o un proyecto que todavia no lo seteo en Vercel)
// esta ruta queda sin proteccion real -- aceptable para un cron interno sin side effects
// destructivos (solo lee/escribe su propio cache), pero conviene setear CRON_SECRET antes
// de depender de esto en produccion.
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
    const summary = await scanFullCatalog();
    return NextResponse.json({ ok: true, ...summary });
  } catch (err) {
    console.error("cron/catalog-scan: error corriendo scanFullCatalog:", err);
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Error desconocido" },
      { status: 500 },
    );
  }
}
