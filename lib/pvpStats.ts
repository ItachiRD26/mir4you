// Catalogo de los stats de combate "avanzados" que trae nft/character/stats (confirmado
// en vivo: 68 entradas en total). Los 6 stats base (HP/MP/PHYS ATK/Spell ATK/PHYS
// DEF/Spell DEF) ya vienen gratis en nft/lists y se filtran aparte (ver
// lib/engine/categories/pvp.ts) -- esto son los otros 26 que SOLO estan en este
// endpoint de detalle, uno por cuenta.
//
// Los de monstruos/jefes/antidemonios quedaban afuera a proposito (ver abajo, "pve")
// hasta que el dueño mando los iconos de referencia de TODOS los stats (nov 2026) y pidio
// sumarlos aca, al final de la lista. Todo lo de farmeo/economia se queda en
// lib/farmingStats.ts (Mineros), confirmado otra vez en esa misma vuelta.
export type AdvancedStatGroup = "precision" | "damage" | "control" | "utility" | "pve";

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
  // Grupo "pve" -- pedido explicito del dueño, nov 2026: "los de monstruos jefe y anti
  // demon en pvp al final tambien" (van ahi porque es contra lo que peleas, aunque no
  // sea contra otro jugador). apiName son nombres de buena fe siguiendo el patron ya
  // confirmado del resto del catalogo (Antidemon Power es el unico 100% seguro, ya
  // estaba nombrado antes de esta vuelta) -- NO confirmados contra una respuesta real de
  // nft/character/stats todavia, si el filtro no engancha nada es la primera sospecha.
  { key: "monsterDmgBoost", apiName: "Monster ATK DMG Boost", group: "pve" },
  { key: "monsterDmgReduction", apiName: "Monster DMG Reduction", group: "pve" },
  { key: "bossDmgBoost", apiName: "Boss ATK DMG Boost", group: "pve" },
  { key: "bossDmgReduction", apiName: "Boss DMG Reduction", group: "pve" },
  { key: "monsterAccuracyBoost", apiName: "Monster Accuracy Boost", group: "pve" },
  { key: "monsterEvaBoost", apiName: "Monster EVA Boost", group: "pve" },
  { key: "antidemonPower", apiName: "Antidemon Power", group: "pve" },
  // "Vida" -- stat nuevo que el dueño confirmo que es real y distinto de PS/HP ("sirve
  // para expediciones y tal"), pero no dio el nombre exacto que devuelve la API --
  // "Life" es la mejor suposicion siguiendo el patron corto de los demas (CRIT/EVA/etc),
  // sin confirmar.
  { key: "life", apiName: "Life", group: "pve" },
];

export const ADVANCED_STAT_GROUPS: AdvancedStatGroup[] = ["precision", "damage", "control", "utility", "pve"];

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
