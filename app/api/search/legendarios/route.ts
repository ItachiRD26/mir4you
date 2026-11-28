import { NextResponse } from "next/server";
import { canSearch } from "@/lib/access";
import { runLegendariosSearch, type CraftStatFilter } from "@/lib/engine/categories/legendarios";
import { findCraftStatDef } from "@/lib/craftStats";
import { getCurrentUser } from "@/lib/firebase/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 180;

function isPositiveNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

// `craftStatFilters` es opt-in (array de {key,min} igual que advancedStatFilters en
// pvp.ts) -- un cliente viejo que todavia no manda este campo sigue funcionando igual que
// antes, solo con el filtro de materiales (minQuantity/onlyTradeable, ahora
// materialMinQuantity/onlyTradeableMaterials internamente).
function parseCraftStatFilters(value: unknown): CraftStatFilter[] {
  if (!Array.isArray(value)) return [];
  const out: CraftStatFilter[] = [];
  for (const entry of value) {
    if (!entry || typeof entry !== "object") continue;
    const key = (entry as Record<string, unknown>).key;
    const min = (entry as Record<string, unknown>).min;
    if (typeof key !== "string" || !findCraftStatDef(key)) continue;
    out.push({ key, min: isPositiveNumber(min) ? min : 0 });
  }
  return out;
}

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
  const b = (body ?? {}) as Record<string, unknown>;

  const levelMin = isPositiveNumber(b.levelMin) ? b.levelMin : 1;
  const levelMax = isPositiveNumber(b.levelMax) ? b.levelMax : 200;
  const minPriceUsd = isPositiveNumber(b.minPriceUsd) ? b.minPriceUsd : 5;
  const maxPriceUsd = isPositiveNumber(b.maxPriceUsd) ? b.maxPriceUsd : 80;
  const minPowerScore = isPositiveNumber(b.minPowerScore) ? b.minPowerScore : 0;
  // minQuantity/onlyTradeable: nombres viejos, se siguen aceptando por compatibilidad con
  // un cliente que todavia no manda los nombres nuevos.
  const materialMinQuantity = isPositiveNumber(b.materialMinQuantity)
    ? b.materialMinQuantity
    : isPositiveNumber(b.minQuantity)
      ? b.minQuantity
      : 10;
  const onlyTradeableMaterials =
    typeof b.onlyTradeableMaterials === "boolean" ? b.onlyTradeableMaterials : typeof b.onlyTradeable === "boolean" ? b.onlyTradeable : false;
  const craftStatFilters = parseCraftStatFilters(b.craftStatFilters);

  if (levelMin > levelMax || minPriceUsd > maxPriceUsd) {
    return NextResponse.json({ error: "Rango invalido" }, { status: 400 });
  }

  try {
    const result = await runLegendariosSearch({
      levelMin,
      levelMax,
      classId: 0,
      region: "",
      minPriceUsd,
      maxPriceUsd,
      minPowerScore,
      materialMinQuantity,
      onlyTradeableMaterials,
      craftStatFilters,
      wemixFallbackUsd: 0.26,
    });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "No se pudo completar la busqueda" },
      { status: 500 },
    );
  }
}
