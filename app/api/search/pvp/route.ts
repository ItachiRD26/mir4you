import { NextResponse } from "next/server";
import { canSearch } from "@/lib/access";
import { runPvpSearch } from "@/lib/engine/categories/pvp";
import { getCurrentUser } from "@/lib/firebase/session";
import { parsePvpCriteria } from "@/lib/validation/pvpCriteria";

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
  const parsed = parsePvpCriteria(body);
  if ("error" in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    // Si el usuario cancela la busqueda desde el navegador (boton "Detener busqueda"),
    // request.signal se dispara -- el trabajo en lib/engine ya en curso sigue corriendo
    // en el servidor hasta que termine (no esta cableado para abortar las requests a la
    // API de MIR4 a mitad de camino), pero al menos el handler no se queda esperando.
    const abortPromise = new Promise<never>((_, reject) => {
      request.signal.addEventListener("abort", () => reject(new Error("CANCELLED")));
    });
    const result = await Promise.race([runPvpSearch(parsed.criteria), abortPromise]);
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
