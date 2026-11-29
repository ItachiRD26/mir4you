// Catalogo de los stats de combate "avanzados" que trae nft/character/stats (confirmado
// en vivo: 68 entradas en total). Los 6 stats base (HP/MP/PHYS ATK/Spell ATK/PHYS
// DEF/Spell DEF) ya vienen gratis en nft/lists y se filtran aparte (ver
// lib/engine/categories/pvp.ts) -- esto son los otros 26 que SOLO estan en este
// endpoint de detalle, uno por cuenta.
//
// A proposito quedan AFUERA los que no son de combate PvP: todo lo de monstruos/jefes
// (Monster/Boss ATK DMG Boost, Monster/Boss DMG Reduction, Monster Accuracy/EVA Boost,
// Antidemon Power), y todo lo de farmeo/economia (EXP de caza, obtencion de
// cobre/energia/acero oscuro, probabilidad de caida, aceleracion de minado/recoleccion/
// excavacion, efecto de pocion, apertura de cajas, entrenamiento solitario, probabilidad
// de mejora de equipo/artefacto de dragon, vigor maximo, EXP de orbe de alma magica) --
// el usuario pidio explicitamente dejar eso afuera.
export type AdvancedStatGroup = "precision" | "damage" | "control" | "utility";

export interface AdvancedStatDef {
  key: string;
  apiName: string;
  group: AdvancedStatGroup;
}

// Orden = prioridad de mas a menos importante para PvP (pedido explicito del dueño, nov
// 2026, tras varias rondas de intercambio sobre el orden exacto): Precision/Evasion/
// Critico primero, despues Habilidad (el que explicito nombro), despues el resto de
// aumentos/reducciones/resistencias en bloque sin orden fino entre si, Utilidad al final.
// No es dato de meta real confirmado del juego -- es el criterio del dueño, no
// investigacion de balance.
export const ADVANCED_STAT_DEFS: AdvancedStatDef[] = [
  { key: "accuracy", apiName: "Accuracy", group: "precision" },
  { key: "evasion", apiName: "EVA", group: "precision" },
  { key: "crit", apiName: "CRIT", group: "precision" },
  { key: "critEva", apiName: "CRIT EVA", group: "precision" },
  { key: "skillDmgBoost", apiName: "Skill ATK DMG Boost", group: "damage" },
  { key: "skillDmgReduction", apiName: "Skill DMG Reduction", group: "damage" },
  { key: "critDmgBoost", apiName: "CRIT ATK DMG Boost", group: "damage" },
  { key: "critDmgReduction", apiName: "CRIT DMG Reduction", group: "damage" },
  { key: "bashDmgBoost", apiName: "Bash ATK DMG Boost", group: "damage" },
  { key: "bashDmgReduction", apiName: "Bash DMG Reduction", group: "damage" },
  { key: "pvpDmgBoost", apiName: "PvP ATK DMG Boost", group: "damage" },
  { key: "pvpDmgReduction", apiName: "PvP DMG Reduction", group: "damage" },
  { key: "allDmgBoost", apiName: "All ATK DMG Boost", group: "damage" },
  { key: "allDmgReduction", apiName: "All DMG Reduction", group: "damage" },
  { key: "basicDmgBoost", apiName: "Basic ATK DMG Boost", group: "damage" },
  { key: "basicDmgReduction", apiName: "Basic DMG Reduction", group: "damage" },
  { key: "stunSuccess", apiName: "Stun Success Boost", group: "control" },
  { key: "stunResist", apiName: "Stun RES Boost", group: "control" },
  { key: "debilitationSuccess", apiName: "Debilitation Success Boost", group: "control" },
  { key: "debilitationResist", apiName: "Debilitation RES Boost", group: "control" },
  { key: "silenceSuccess", apiName: "Silence Success Boost", group: "control" },
  { key: "silenceResist", apiName: "Silence RES Boost", group: "control" },
  { key: "knockdownSuccess", apiName: "Knockdown Success Boost", group: "control" },
  { key: "knockdownResist", apiName: "Knockdown RES Boost", group: "control" },
  { key: "skillCooldownReduction", apiName: "Skill Cooldown Reduction", group: "utility" },
  { key: "mpCostReduction", apiName: "MP Cost Reduction", group: "utility" },
];

export const ADVANCED_STAT_GROUPS: AdvancedStatGroup[] = ["precision", "damage", "control", "utility"];

export function findAdvancedStatDef(key: string): AdvancedStatDef | undefined {
  return ADVANCED_STAT_DEFS.find((d) => d.key === key);
}

// nft/character/stats devuelve los valores como string formateado ("293.7%", "5,030",
// "1,778sec") -- esto los deja en numero puro para poder comparar contra un filtro.
export function parseStatNumber(raw: string): number {
  const cleaned = raw.replace(/,/g, "").replace(/%/g, "").replace(/sec$/i, "").trim();
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : 0;
}
