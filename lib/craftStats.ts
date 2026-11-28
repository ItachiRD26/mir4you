// Catalogo de los stats de "exito de mejora" que trae nft/character/stats (confirmado en
// vivo, 2026-11-19), relevantes para la categoria Legendarios: son los que suben la
// probabilidad de que una mejora de equipo/artefacto de dragon salga bien. Separados de
// lib/pvpStats.ts (combate PvP) y lib/farmingStats.ts (economia/farmeo) porque no son
// stats de combate ni de farmeo, son de progresion/crafteo.
import { parseStatNumber } from "./pvpStats";

export type CraftStatGroup = "equipo" | "artefacto";

export interface CraftStatDef {
  key: string;
  apiName: string;
  group: CraftStatGroup;
}

export const CRAFT_STAT_DEFS: CraftStatDef[] = [
  { key: "equipEnhanceUc", apiName: "Equipment Enhancement Success Chance Boost (UC)", group: "equipo" },
  { key: "equipEnhanceR", apiName: "Equipment Enhancement Success Chance Boost (R)", group: "equipo" },
  { key: "equipEnhanceE", apiName: "Equipment Enhancement Success Chance Boost (E)", group: "equipo" },
  { key: "equipEnhanceL", apiName: "Equipment Enhancement Success Chance Boost (L)", group: "equipo" },
  { key: "equipEnhanceUcL", apiName: "Equipment Enhancement Success Chance Boost (UC-L)", group: "equipo" },
  { key: "dragonEnhanceR", apiName: "Dragon Artifact Enhancement Success Chance Boost (R)", group: "artefacto" },
  { key: "dragonEnhanceE", apiName: "Dragon Artifact Enhancement Success Chance Boost (E)", group: "artefacto" },
  { key: "dragonEnhanceL", apiName: "Dragon Artifact Enhancement Success Chance Boost (L)", group: "artefacto" },
  { key: "dragonEnhanceUcL", apiName: "Dragon Artifact Enhancement Success Chance Boost (UC-L)", group: "artefacto" },
];

export const CRAFT_STAT_GROUPS: CraftStatGroup[] = ["equipo", "artefacto"];

export function findCraftStatDef(key: string): CraftStatDef | undefined {
  return CRAFT_STAT_DEFS.find((d) => d.key === key);
}

export { parseStatNumber };
