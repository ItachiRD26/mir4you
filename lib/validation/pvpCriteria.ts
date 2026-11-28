import { CLASS_OPTIONS, REGION_OPTIONS } from "@/lib/presets";
import { findAdvancedStatDef } from "@/lib/pvpStats";
import type { AdvancedStatFilter, PvpCriteria } from "@/lib/engine/categories/pvp";

const DEFAULTS: PvpCriteria = {
  levelMin: 1,
  levelMax: 200,
  classId: 0,
  region: "",
  minPriceUsd: 5,
  maxPriceUsd: 100,
  minPowerScore: 100000,
  minHp: 0,
  minMp: 0,
  minPhysAtk: 0,
  minSpellAtk: 0,
  minPhysDef: 0,
  minSpellDef: 0,
  minPvpPotential: 0,
  minCodex: 0,
  advancedStatFilters: [],
  wemixFallbackUsd: 0.26,
};

function isPositiveNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

export function parsePvpCriteria(body: unknown): { criteria: PvpCriteria } | { error: string } {
  if (!body || typeof body !== "object") return { error: "Body invalido" };
  const b = body as Record<string, unknown>;

  const criteria: PvpCriteria = {
    levelMin: (b.levelMin as number) ?? DEFAULTS.levelMin,
    levelMax: (b.levelMax as number) ?? DEFAULTS.levelMax,
    classId: (b.classId as number) ?? DEFAULTS.classId,
    region: (b.region as string) ?? DEFAULTS.region,
    minPriceUsd: (b.minPriceUsd as number) ?? DEFAULTS.minPriceUsd,
    maxPriceUsd: (b.maxPriceUsd as number) ?? DEFAULTS.maxPriceUsd,
    minPowerScore: (b.minPowerScore as number) ?? DEFAULTS.minPowerScore,
    minHp: (b.minHp as number) ?? DEFAULTS.minHp,
    minMp: (b.minMp as number) ?? DEFAULTS.minMp,
    minPhysAtk: (b.minPhysAtk as number) ?? DEFAULTS.minPhysAtk,
    minSpellAtk: (b.minSpellAtk as number) ?? DEFAULTS.minSpellAtk,
    minPhysDef: (b.minPhysDef as number) ?? DEFAULTS.minPhysDef,
    minSpellDef: (b.minSpellDef as number) ?? DEFAULTS.minSpellDef,
    minPvpPotential: (b.minPvpPotential as number) ?? DEFAULTS.minPvpPotential,
    minCodex: (b.minCodex as number) ?? DEFAULTS.minCodex,
    advancedStatFilters: Array.isArray(b.advancedStatFilters)
      ? (b.advancedStatFilters as AdvancedStatFilter[])
      : DEFAULTS.advancedStatFilters,
    wemixFallbackUsd: DEFAULTS.wemixFallbackUsd,
  };

  const numericFields: (keyof PvpCriteria)[] = [
    "levelMin",
    "levelMax",
    "minPriceUsd",
    "maxPriceUsd",
    "minPowerScore",
    "minHp",
    "minMp",
    "minPhysAtk",
    "minSpellAtk",
    "minPhysDef",
    "minSpellDef",
    "minPvpPotential",
    "minCodex",
  ];
  for (const field of numericFields) {
    if (!isPositiveNumber(criteria[field])) return { error: `${field} debe ser un numero positivo` };
  }
  if (!CLASS_OPTIONS.some((c) => c.code === criteria.classId)) return { error: "classId invalido" };
  if (!REGION_OPTIONS.some((r) => r.code === criteria.region)) return { error: "region invalida" };
  if (criteria.levelMin > criteria.levelMax) return { error: "levelMin no puede ser mayor que levelMax" };
  if (criteria.minPriceUsd > criteria.maxPriceUsd) return { error: "minPriceUsd no puede ser mayor que maxPriceUsd" };
  if (!Array.isArray(criteria.advancedStatFilters)) {
    return { error: "advancedStatFilters debe ser un array" };
  }
  for (const filter of criteria.advancedStatFilters) {
    if (!findAdvancedStatDef(filter.key)) return { error: `stat avanzado desconocido: ${filter.key}` };
    if (!isPositiveNumber(filter.min)) return { error: `${filter.key}: min debe ser un numero positivo` };
  }

  return { criteria };
}
