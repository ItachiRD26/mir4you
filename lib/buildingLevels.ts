// Catalogo de los edificios de Conquista (nft/character/building) -- confirmado en vivo
// contra 2 cuentas reales, 2026-11-20. Este endpoint NO estaba documentado en ningun lado
// del proyecto hasta ahora: se encontro inspeccionando el bundle JS de xdraco.com (chunk
// lazy-loaded "NftCharacterConquest", archivo file.mir4global.com/xdraco/dist/76c4074.js)
// porque el dueño mostro una captura de la seccion "Conquest" de la pagina de xdraco que
// no aparecia en ningun endpoint ya conocido (summary/assets/potential/stats/etc).
// Los buildingId son las claves fijas que devuelve la API -- "items" tambien aparece en
// data pero es un array sin relacion, no un edificio mas (se ignora).
// "group" fijo en "conquista" para los 10 -- existe solo para poder reusar el componente
// generico app/AdvancedStatPicker.tsx (pide StatPickerDef<G> = {key, group}) sin tener
// que escribir un picker aparte solo para esto.
export interface BuildingDef {
  key: string;
  buildingId: string;
  name: string; // nombre real en ingles, tal cual lo devuelve la API
  group: "conquista";
}

export const BUILDING_DEFS: BuildingDef[] = [
  { key: "mine", buildingId: "3000000", name: "Mine", group: "conquista" },
  { key: "forge", buildingId: "2000000", name: "Forge", group: "conquista" },
  { key: "sanctuaryOfHydra", buildingId: "10000000", name: "Sanctuary of Hydra", group: "conquista" },
  { key: "towerOfConquest", buildingId: "1000000", name: "Tower of Conquest", group: "conquista" },
  { key: "towerOfQuintessence", buildingId: "6000000", name: "Tower of Quintessence", group: "conquista" },
  { key: "millennialTree", buildingId: "4000000", name: "Millennial Tree", group: "conquista" },
  { key: "portal", buildingId: "9000000", name: "Portal", group: "conquista" },
  { key: "towerOfVictory", buildingId: "7000000", name: "Tower of Victory", group: "conquista" },
  { key: "trainingSanctum", buildingId: "5000000", name: "Training Sanctum", group: "conquista" },
  { key: "holyShrine", buildingId: "8000000", name: "Holy Shrine", group: "conquista" },
];

export const BUILDING_GROUPS: "conquista"[] = ["conquista"];

export function findBuildingDef(key: string): BuildingDef | undefined {
  return BUILDING_DEFS.find((d) => d.key === key);
}
