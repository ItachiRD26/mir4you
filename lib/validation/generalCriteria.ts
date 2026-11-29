import { CLASS_OPTIONS, GRADE_OPTIONS, ITEM_PRESETS, REGION_OPTIONS, RESOURCE_OPTIONS, TIER_OPTIONS } from "@/lib/presets";
import type { ItemFilter, ResourceFilter, WatcherConfig } from "@/lib/types";

const DEFAULTS: WatcherConfig = {
  levelMin: 1,
  levelMax: 200,
  classIds: [],
  regions: [],
  minPriceUsd: 5,
  maxPriceUsd: 50,
  minPowerScore: 0,
  minSlotsUsed: 0,
  itemFilters: [],
  resourceFilters: [],
  cycleMinutes: 0,
  maxDetailPerCycle: 0,
  detailPauseMs: 0,
  wemixFallbackUsd: 0.26,
};

function isPositiveNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

export function parseGeneralCriteria(body: unknown): { config: WatcherConfig } | { error: string } {
  if (!body || typeof body !== "object") return { error: "Body invalido" };
  const b = body as Record<string, unknown>;

  const config: WatcherConfig = {
    ...DEFAULTS,
    levelMin: (b.levelMin as number) ?? DEFAULTS.levelMin,
    levelMax: (b.levelMax as number) ?? DEFAULTS.levelMax,
    classIds: Array.isArray(b.classIds) ? (b.classIds as number[]) : DEFAULTS.classIds,
    regions: Array.isArray(b.regions) ? (b.regions as string[]) : DEFAULTS.regions,
    minPriceUsd: (b.minPriceUsd as number) ?? DEFAULTS.minPriceUsd,
    maxPriceUsd: (b.maxPriceUsd as number) ?? DEFAULTS.maxPriceUsd,
    minPowerScore: (b.minPowerScore as number) ?? DEFAULTS.minPowerScore,
    minSlotsUsed: (b.minSlotsUsed as number) ?? DEFAULTS.minSlotsUsed,
    itemFilters: Array.isArray(b.itemFilters) ? (b.itemFilters as ItemFilter[]) : DEFAULTS.itemFilters,
    resourceFilters: Array.isArray(b.resourceFilters) ? (b.resourceFilters as ResourceFilter[]) : DEFAULTS.resourceFilters,
  };

  if (
    !isPositiveNumber(config.levelMin) ||
    !isPositiveNumber(config.levelMax) ||
    !isPositiveNumber(config.minPriceUsd) ||
    !isPositiveNumber(config.maxPriceUsd) ||
    !isPositiveNumber(config.minPowerScore) ||
    !isPositiveNumber(config.minSlotsUsed)
  ) {
    return { error: "Todos los campos numericos deben ser positivos" };
  }
  for (const rf of config.resourceFilters) {
    if (!RESOURCE_OPTIONS.some((r) => r.code === rf.type)) {
      return { error: `resourceFilters: tipo invalido ${rf.type}` };
    }
    if (!isPositiveNumber(rf.min)) {
      return { error: "resourceFilters: min debe ser un numero positivo" };
    }
  }
  if (!config.classIds.every((id) => CLASS_OPTIONS.some((c) => c.code === id))) {
    return { error: "classIds invalido" };
  }
  if (!config.regions.every((r) => REGION_OPTIONS.some((opt) => opt.code === r))) {
    return { error: "regions invalido" };
  }
  if (config.levelMin > config.levelMax) {
    return { error: "levelMin no puede ser mayor que levelMax" };
  }
  if (config.minPriceUsd > config.maxPriceUsd) {
    return { error: "minPriceUsd no puede ser mayor que maxPriceUsd" };
  }
  if (!Array.isArray(config.itemFilters)) {
    return { error: "itemFilters debe ser un array" };
  }
  for (const filter of config.itemFilters) {
    if (!ITEM_PRESETS.some((p) => p.id === filter.presetId)) {
      return { error: `presetId desconocido: ${filter.presetId}` };
    }
    if (filter.presetId === "custom" && !filter.customSearchTerm?.trim()) {
      return { error: "customSearchTerm es requerido cuando presetId es 'custom'" };
    }
    if (!isPositiveNumber(filter.minQuantity)) {
      return { error: "minQuantity debe ser un numero positivo" };
    }
    filter.onlyTradeable = typeof filter.onlyTradeable === "boolean" ? filter.onlyTradeable : false;
    filter.required = typeof filter.required === "boolean" ? filter.required : false;
    filter.targetGrades = Array.isArray(filter.targetGrades) ? filter.targetGrades : [];
    if (!filter.targetGrades.every((g) => GRADE_OPTIONS.some((opt) => opt.code === g))) {
      return { error: `targetGrades invalido para ${filter.presetId}` };
    }
    filter.targetTiers = Array.isArray(filter.targetTiers) ? filter.targetTiers : [];
    if (!filter.targetTiers.every((t) => TIER_OPTIONS.some((opt) => opt.code === t))) {
      return { error: `targetTiers invalido para ${filter.presetId}` };
    }
  }

  return { config };
}
