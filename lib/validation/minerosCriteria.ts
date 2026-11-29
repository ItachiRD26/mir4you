import { CLASS_OPTIONS, GRADE_OPTIONS, REGION_OPTIONS } from "@/lib/presets";
import { findFarmingStatDef } from "@/lib/farmingStats";
import { findBuildingDef } from "@/lib/buildingLevels";
import type { BuildingFilter, FarmingStatFilter, MinerosCriteria } from "@/lib/engine/categories/mineros";

const DEFAULTS: MinerosCriteria = {
  levelMin: 1,
  levelMax: 200,
  classId: 0,
  region: "",
  minPriceUsd: 5,
  maxPriceUsd: 50,
  minPowerScore: 0,
  minHuntingPotential: 0,
  farmingStatFilters: [],
  buildingFilters: [],
  spiritTreasureMinQuantity: 0,
  spiritTreasureGrade: "",
  wemixFallbackUsd: 0.26,
};

function isPositiveNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

export function parseMinerosCriteria(body: unknown): { criteria: MinerosCriteria } | { error: string } {
  if (!body || typeof body !== "object") return { error: "Body invalido" };
  const b = body as Record<string, unknown>;

  const criteria: MinerosCriteria = {
    levelMin: (b.levelMin as number) ?? DEFAULTS.levelMin,
    levelMax: (b.levelMax as number) ?? DEFAULTS.levelMax,
    classId: (b.classId as number) ?? DEFAULTS.classId,
    region: (b.region as string) ?? DEFAULTS.region,
    minPriceUsd: (b.minPriceUsd as number) ?? DEFAULTS.minPriceUsd,
    maxPriceUsd: (b.maxPriceUsd as number) ?? DEFAULTS.maxPriceUsd,
    minPowerScore: (b.minPowerScore as number) ?? DEFAULTS.minPowerScore,
    minHuntingPotential: (b.minHuntingPotential as number) ?? DEFAULTS.minHuntingPotential,
    farmingStatFilters: Array.isArray(b.farmingStatFilters)
      ? (b.farmingStatFilters as FarmingStatFilter[])
      : DEFAULTS.farmingStatFilters,
    buildingFilters: Array.isArray(b.buildingFilters) ? (b.buildingFilters as BuildingFilter[]) : DEFAULTS.buildingFilters,
    spiritTreasureMinQuantity: isPositiveNumber(b.spiritTreasureMinQuantity)
      ? b.spiritTreasureMinQuantity
      : DEFAULTS.spiritTreasureMinQuantity,
    spiritTreasureGrade: (b.spiritTreasureGrade as string) ?? DEFAULTS.spiritTreasureGrade,
    wemixFallbackUsd: DEFAULTS.wemixFallbackUsd,
  };

  const numericFields: (keyof MinerosCriteria)[] = [
    "levelMin",
    "levelMax",
    "minPriceUsd",
    "maxPriceUsd",
    "minPowerScore",
    "minHuntingPotential",
    "spiritTreasureMinQuantity",
  ];
  for (const field of numericFields) {
    if (!isPositiveNumber(criteria[field])) return { error: `${field} debe ser un numero positivo` };
  }
  if (!CLASS_OPTIONS.some((c) => c.code === criteria.classId)) return { error: "classId invalido" };
  if (!REGION_OPTIONS.some((r) => r.code === criteria.region)) return { error: "region invalida" };
  if (criteria.spiritTreasureGrade && !GRADE_OPTIONS.some((g) => g.code === criteria.spiritTreasureGrade)) {
    return { error: "spiritTreasureGrade invalido" };
  }
  if (criteria.levelMin > criteria.levelMax) return { error: "levelMin no puede ser mayor que levelMax" };
  if (criteria.minPriceUsd > criteria.maxPriceUsd) return { error: "minPriceUsd no puede ser mayor que maxPriceUsd" };
  if (!Array.isArray(criteria.farmingStatFilters)) {
    return { error: "farmingStatFilters debe ser un array" };
  }
  for (const filter of criteria.farmingStatFilters) {
    if (!findFarmingStatDef(filter.key)) return { error: `stat de farmeo desconocido: ${filter.key}` };
    if (!isPositiveNumber(filter.min)) return { error: `${filter.key}: min debe ser un numero positivo` };
  }
  if (!Array.isArray(criteria.buildingFilters)) {
    return { error: "buildingFilters debe ser un array" };
  }
  for (const filter of criteria.buildingFilters) {
    if (!findBuildingDef(filter.key)) return { error: `edificio desconocido: ${filter.key}` };
    if (!isPositiveNumber(filter.min)) return { error: `${filter.key}: min debe ser un numero positivo` };
  }

  return { criteria };
}
