import { findCraftStatDef } from "@/lib/craftStats";
import type { CraftStatFilter, LegendariosCriteria } from "@/lib/engine/categories/legendarios";

const DEFAULTS: LegendariosCriteria = {
  levelMin: 1,
  levelMax: 200,
  classId: 0,
  region: "",
  minPriceUsd: 5,
  maxPriceUsd: 80,
  minPowerScore: 0,
  materialMinQuantity: 10,
  onlyTradeableMaterials: false,
  craftStatFilters: [],
  wemixFallbackUsd: 0.26,
};

function isPositiveNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

// Espejo de parsePvpCriteria/parseMinerosCriteria -- no existia un validador propio para
// esta categoria (app/api/search/legendarios/route.ts valida inline con sus propios
// nombres de campo viejos, minQuantity/onlyTradeable), este queda como el que usan las
// alertas guardadas (ver lib/alerts.ts), que necesitan poder re-validar un criterio ya
// guardado sin pasar por esa ruta.
export function parseLegendariosCriteria(body: unknown): { criteria: LegendariosCriteria } | { error: string } {
  if (!body || typeof body !== "object") return { error: "Body invalido" };
  const b = body as Record<string, unknown>;

  const materialMinQuantity = isPositiveNumber(b.materialMinQuantity)
    ? b.materialMinQuantity
    : isPositiveNumber(b.minQuantity)
      ? b.minQuantity
      : DEFAULTS.materialMinQuantity;
  const onlyTradeableMaterials =
    typeof b.onlyTradeableMaterials === "boolean"
      ? b.onlyTradeableMaterials
      : typeof b.onlyTradeable === "boolean"
        ? b.onlyTradeable
        : DEFAULTS.onlyTradeableMaterials;

  const criteria: LegendariosCriteria = {
    levelMin: (b.levelMin as number) ?? DEFAULTS.levelMin,
    levelMax: (b.levelMax as number) ?? DEFAULTS.levelMax,
    classId: (b.classId as number) ?? DEFAULTS.classId,
    region: (b.region as string) ?? DEFAULTS.region,
    minPriceUsd: (b.minPriceUsd as number) ?? DEFAULTS.minPriceUsd,
    maxPriceUsd: (b.maxPriceUsd as number) ?? DEFAULTS.maxPriceUsd,
    minPowerScore: (b.minPowerScore as number) ?? DEFAULTS.minPowerScore,
    materialMinQuantity,
    onlyTradeableMaterials,
    craftStatFilters: Array.isArray(b.craftStatFilters) ? (b.craftStatFilters as CraftStatFilter[]) : DEFAULTS.craftStatFilters,
    wemixFallbackUsd: DEFAULTS.wemixFallbackUsd,
  };

  const numericFields: (keyof LegendariosCriteria)[] = [
    "levelMin",
    "levelMax",
    "minPriceUsd",
    "maxPriceUsd",
    "minPowerScore",
    "materialMinQuantity",
  ];
  for (const field of numericFields) {
    if (!isPositiveNumber(criteria[field])) return { error: `${field} debe ser un numero positivo` };
  }
  if (criteria.levelMin > criteria.levelMax) return { error: "levelMin no puede ser mayor que levelMax" };
  if (criteria.minPriceUsd > criteria.maxPriceUsd) return { error: "minPriceUsd no puede ser mayor que maxPriceUsd" };
  if (!Array.isArray(criteria.craftStatFilters)) return { error: "craftStatFilters debe ser un array" };
  for (const filter of criteria.craftStatFilters) {
    if (!findCraftStatDef(filter.key)) return { error: `stat de crafteo desconocido: ${filter.key}` };
    if (!isPositiveNumber(filter.min)) return { error: `${filter.key}: min debe ser un numero positivo` };
  }

  return { criteria };
}
