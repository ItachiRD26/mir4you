// Catalogo de los stats de farmeo/economia que trae nft/character/stats (mismo
// endpoint y mismo request que usa lib/pvpStats.ts para los stats avanzados de PvP --
// confirmado en vivo: 16 entradas de esta familia dentro de las 68 totales). Ninguno de
// estos viene gratis en nft/lists, asi que lib/engine/categories/mineros.ts los pide
// como opt-in (solo si el usuario elige alguno), igual que PvP con los suyos.
//
// A proposito quedan AFUERA los que ya cataloga lib/pvpStats.ts (Precision/Evasion/
// Crit/amplificadores de daño PvP/control) y los de combate contra monstruos/jefes
// (Antidemon Power, Monster/Boss ATK DMG Boost, etc) -- esos no son de farmeo/economia.
export type FarmingStatGroup = "economia" | "velocidad" | "supervivencia" | "progreso";

export interface FarmingStatDef {
  key: string;
  apiName: string;
  group: FarmingStatGroup;
}

// Orden = prioridad de mas a menos importante para Mineros (pedido explicito del dueño,
// nov 2026: "el orden de los stats, obtencion de acero oscuro, aumento de velocidad de
// minado, recoleccion y recoleccion de energia" -- esos 4 van primero en ese orden
// exacto). El resto se queda en el orden que ya tenia (agrupado por economia/velocidad/
// supervivencia/progreso), no es un pedido puntual del dueño.
export const FARMING_STAT_DEFS: FarmingStatDef[] = [
  { key: "darksteelGainBoost", apiName: "Darksteel Gain Boost", group: "economia" },
  { key: "miningBoost", apiName: "Mining Boost", group: "velocidad" },
  { key: "gatheringBoost", apiName: "Gathering Boost", group: "velocidad" },
  { key: "energyGatheringBoost", apiName: "Energy Gathering Boost", group: "velocidad" },
  // economia: cuanto cobre/energia saca la cuenta de cazar, y que tan seguido le caen
  // drops (incluyendo los de suerte).
  { key: "huntingExpBoost", apiName: "Hunting EXP Boost", group: "economia" },
  { key: "copperGainBoost", apiName: "Hunting Copper Gain Boost", group: "economia" },
  { key: "energyGainBoost", apiName: "Energy Gain Boost", group: "economia" },
  { key: "dropChanceBoost", apiName: "Drop Chance Boost", group: "economia" },
  { key: "luckyDropChanceBoost", apiName: "Lucky Drop Chance Boost", group: "economia" },
  // velocidad: que tan rapido excava/abre cajas.
  { key: "boxOpenTimeBoost", apiName: "Box Open Time Boost", group: "velocidad" },
  // supervivencia: que tan bien aguanta sesiones largas de farmeo sin volver a pueblo.
  { key: "hpPotionEffectBoost", apiName: "HP Potion Effect Boost", group: "supervivencia" },
  { key: "mpPotionEffectBoost", apiName: "MP Potion Effect Boost", group: "supervivencia" },
  { key: "skillHpRecoveryBoost", apiName: "Skill HP Recovery Am't Boost", group: "supervivencia" },
  // progreso: inversion de mediano/largo plazo (entrenamiento solitario, vigor, orbe de alma).
  { key: "solitudeTrainingBoost", apiName: "Solitude Training Success Chance Boost", group: "progreso" },
  { key: "maxVigorBoost", apiName: "Max Vigor Boost (sec)", group: "progreso" },
  { key: "soulOrbExpBoost", apiName: "Magical Soul Orb Upgrade EXP Boost", group: "progreso" },
  // Pedido explicito del dueño, nov 2026: "esos ponlos al final en los de mineros, los de
  // excavacion, agua divina, etc" -- van al final, no se reordena el resto. apiName son
  // nombres de buena fe siguiendo el patron ya confirmado del resto del catalogo, NO
  // confirmados contra una respuesta real de nft/character/stats todavia -- si el filtro
  // no engancha nada es la primera sospecha.
  { key: "hpRegenBoost", apiName: "HP Regen Boost (10sec)", group: "supervivencia" },
  { key: "mpRegenBoost", apiName: "MP Regen Boost (10sec)", group: "supervivencia" },
  { key: "excavationBoost", apiName: "Excavation Boost", group: "velocidad" },
  { key: "holyWaterCooldownReduction", apiName: "Holy Water Cooldown Reduction", group: "supervivencia" },
  // Mejora de Equipo/Artefacto de Dragon: resultaron ser 5 grados cada uno (no 4) --
  // confirmado contra captura real del dueño (nov 2026), que mostro Inusual/Raro/Epico/
  // Legendario Y ADEMAS un "Inusual a legendario" (catch-all de todo el rango). Los
  // apiName siguen siendo de buena fe, NO confirmados contra la respuesta cruda de la
  // API (la captura es la pantalla del juego, no el JSON).
  { key: "equipmentEnhanceUncommonBoost", apiName: "Equipment Enhance Success Boost (Uncommon)", group: "progreso" },
  { key: "equipmentEnhanceRareBoost", apiName: "Equipment Enhance Success Boost (Rare)", group: "progreso" },
  { key: "equipmentEnhanceEpicBoost", apiName: "Equipment Enhance Success Boost (Epic)", group: "progreso" },
  { key: "equipmentEnhanceLegendaryBoost", apiName: "Equipment Enhance Success Boost (Legendary)", group: "progreso" },
  { key: "equipmentEnhanceAllGradesBoost", apiName: "Equipment Enhance Success Boost (Uncommon to Legendary)", group: "progreso" },
  { key: "dragonArtifactEnhanceUncommonBoost", apiName: "Dragon Artifact Enhance Success Boost (Uncommon)", group: "progreso" },
  { key: "dragonArtifactEnhanceRareBoost", apiName: "Dragon Artifact Enhance Success Boost (Rare)", group: "progreso" },
  { key: "dragonArtifactEnhanceEpicBoost", apiName: "Dragon Artifact Enhance Success Boost (Epic)", group: "progreso" },
  { key: "dragonArtifactEnhanceLegendaryBoost", apiName: "Dragon Artifact Enhance Success Boost (Legendary)", group: "progreso" },
  { key: "dragonArtifactEnhanceAllGradesBoost", apiName: "Dragon Artifact Enhance Success Boost (Uncommon to Legendary)", group: "progreso" },
];

export const FARMING_STAT_GROUPS: FarmingStatGroup[] = ["economia", "velocidad", "supervivencia", "progreso"];

export function findFarmingStatDef(key: string): FarmingStatDef | undefined {
  return FARMING_STAT_DEFS.find((d) => d.key === key);
}
