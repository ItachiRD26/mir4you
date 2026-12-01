import { NextResponse } from "next/server";
import { canSearch } from "@/lib/access";
import { createSavedSearch, listSavedSearches } from "@/lib/alerts";
import { getCurrentUser } from "@/lib/firebase/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  const alerts = await listSavedSearches(user.uid);
  return NextResponse.json({
    alerts: alerts.map((a) => ({
      id: a.id,
      category: a.category,
      name: a.name,
      createdAt: a.createdAt?.toMillis?.() ?? 0,
      lastCheckedAt: a.lastCheckedAt?.toMillis?.() ?? null,
    })),
  });
}

// Mismo gate que una busqueda en vivo (ver canSearch en lib/access.ts) -- guardar una
// alerta sin suscripcion activa no tiene sentido, el cron tampoco le haria ningun favor a
// alguien que de todas formas no puede ver resultados en vivo.
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  const gate = await canSearch(user.uid);
  if (!gate.allowed) {
    return NextResponse.json(
      { error: "Necesitas una suscripcion activa para guardar alertas", code: "PAYWALL" },
      { status: 402 },
    );
  }

  const body = await request.json().catch(() => null);
  const b = (body ?? {}) as Record<string, unknown>;
  const category = typeof b.category === "string" ? b.category : "";
  const name = typeof b.name === "string" ? b.name : "";
  if (!category) return NextResponse.json({ error: "Falta category" }, { status: 400 });

  const result = await createSavedSearch({ userId: user.uid, category, name, criteria: b.criteria });
  if ("error" in result) {
    const status = result.error === "LIMIT_REACHED" ? 409 : 400;
    return NextResponse.json({ error: result.error }, { status });
  }
  return NextResponse.json({ ok: true, id: result.id });
}
