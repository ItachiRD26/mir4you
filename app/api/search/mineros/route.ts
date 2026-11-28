import { NextResponse } from "next/server";
import { canSearch } from "@/lib/access";
import { runMinerosSearch } from "@/lib/engine/categories/mineros";
import { getCurrentUser } from "@/lib/firebase/session";
import { parseMinerosCriteria } from "@/lib/validation/minerosCriteria";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 180;

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const gate = await canSearch(user.uid);
  if (!gate.allowed) {
    return NextResponse.json(
      { error: "Necesitas una suscripcion activa para seguir buscando", code: "PAYWALL" },
      { status: 402 },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = parseMinerosCriteria(body);
  if ("error" in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    // Mismo patron que PvP: si el usuario cancela desde el navegador, la busqueda de
    // fondo tambien se corta en vez de seguir gastando requests a la API de MIR4 sin que
    // nadie este esperando el resultado.
    const abortPromise = new Promise<never>((_, reject) => {
      request.signal.addEventListener("abort", () => reject(new Error("CANCELLED")));
    });
    const result = await Promise.race([runMinerosSearch(parsed.criteria), abortPromise]);
    return NextResponse.json(result);
  } catch (err) {
    if (request.signal.aborted) {
      return NextResponse.json({ error: "Busqueda cancelada" }, { status: 499 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "No se pudo completar la busqueda" },
      { status: 500 },
    );
  }
}
