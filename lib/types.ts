export interface ItemFilter {
  presetId: string;
  customSearchTerm: string;
  minQuantity: number;
  onlyTradeable: boolean;
  // true: la cuenta TIENE que cumplir este filtro si o si (se combinan con AND entre
  // si). false (default): alcanza con que la cuenta cumpla cualquiera de los filtros
  // opcionales (se combinan con OR entre si). Reemplaza al viejo "matchMode" global --
  // cada filtro decide su propio rol en vez de que un solo switch afecte a todos los
  // filtros elegidos por igual, que no tenia sentido al combinar categorias distintas.
  required: boolean;
  // Rareza exigida para ESTE item puntual (vacio = cualquier rareza). Antes era un campo
  // global en WatcherConfig que aplicaba por igual a todos los items elegidos, lo cual no
  // tenia sentido al combinar categorias distintas (ej. "Materiales" sin importar rareza
  // + "Equipamiento" solo Legendario) -- cada filtro ahora decide su propia rareza.
  targetGrades: string[];
  // Tier exigido para ESTE item puntual ("1".."4", vacio = cualquier tier). Solo aplica a
  // equipo (arma/armadura/accesorio) -- el nivel de mejora ("+10/+15") no se puede filtrar
  // porque la API no lo expone para equipo suelto/comerciable (solo tier, confirmado nov
  // 2026 via proyecto hermano MIR4-Rentabilidad).
  targetTiers: string[];
}

export interface WatcherConfig {
  levelMin: number;
  levelMax: number;
  // Multi-seleccion de clase/servidor (pedido explicito del dueño, nov 2026: "mejora ese
  // filtro de servidores y clases para uno poder filtrar mas de un servidor o clases
  // juntas") -- vacio = "Todas" (sin filtro), igual semantica que antes tenia classId=0/
  // region="". Las categorias con su propio criterio de un solo valor (Mineros/
  // Legendarios/Boss) siguen mandando un array de 0 o 1 elemento al construir su
  // WatcherConfig interno, sin cambiar su propio comportamiento.
  classIds: number[];
  regions: string[];
  minPriceUsd: number;
  maxPriceUsd: number;
  minPowerScore: number;
  minSlotsUsed: number;
  itemFilters: ItemFilter[];
  // Multi-seleccion de recurso de cuenta (pedido explicito del dueño, nov 2026: "los
  // recursos dividelos con sus respectivos iconos para que se puedan seleccionar
  // individualmente o conjuntamente") -- reemplaza el viejo trio resourceEnabled/
  // resourceType/resourceMin (un solo recurso a la vez). [] = sin filtro de recurso. Cada
  // entrada exige su propio minimo, todas se combinan con AND (la cuenta tiene que
  // cumplir TODOS los recursos elegidos, no cualquiera).
  resourceFilters: ResourceFilter[];
  cycleMinutes: number;
  maxDetailPerCycle: number;
  detailPauseMs: number;
  wemixFallbackUsd: number;
}

export interface CombatStats {
  hp: number;
  mp: number;
  physAtk: number;
  spellAtk: number;
  physDef: number;
  spellDef: number;
}

export interface ListCandidate {
  id: string;
  transportID: number;
  nftID: string;
  url: string;
  level: number;
  classId: number;
  powerScore: number;
  priceWemix: number;
  stats: CombatStats;
}

export interface PotentialInfo {
  total: number;
  totalMax: number;
  hunting: number;
  huntingMax: number;
  pvp: number;
  pvpMax: number;
  secondary: number;
  secondaryMax: number;
}

export interface MatchItem {
  nombre: string;
  icono: string;
  cantidad: number;
  grado: string;
}

export interface GearPiece {
  nombre: string;
  icono: string;
  grado: string;
  // Codigo de TIER_OPTIONS (lib/presets.ts, "0" a "4") -- confirmado en vivo (dic 2026,
  // pedido del dueño: "deberia de mostrar el tier de los equipamientos") que tanto
  // nft/character/summary (equipItem, usado para gear) como nft/character/inven (usado
  // para looseGear) traen este campo en cada pieza de equipo, nunca se habia capturado.
  tier: string;
  comerciable: boolean;
}

export interface ResourceFilter {
  type: string;
  min: number;
}

export interface ResourceMatch {
  tipo: string;
  cantidad: number;
}

export interface Match {
  id: string;
  url: string;
  nivel: number;
  clase: number;
  poder: number;
  servidor: string;
  precio_usd: number;
  cantidad_cajas: number;
  slots_usados: number;
  fecha_encontrado: string;
  objetos: MatchItem[];
  equipo: GearPiece[];
  recurso?: ResourceMatch[];
}

// Desglose de un material de crafteo: cuanto hay en total, y de eso cuanto es
// comerciable vs bound -- sin descartar nada por el toggle de "solo comerciable", a
// diferencia de MatchItem/objetos.
export interface MaterialBreakdown {
  nombre: string;
  icono: string;
  grado: string;
  comerciable: number;
  bound: number;
}

export interface CodexCategory {
  nombre: string;
  total: number;
  completado: number;
  enProgreso: number;
}

export interface TrainingManual {
  nombre: string;
  nivel: number;
}

export interface SpiritPortrait {
  nombre: string;
  origen: string;
  grado: number;
  icono: string;
}

export interface SpiritInfo {
  setsEquipados: SpiritPortrait[][];
  coleccion: SpiritPortrait[];
}

export interface EquippedPiece {
  nombre: string;
  icono: string;
  grado: string;
  tier: number;
  mejora: number;
}

export interface LoadoutSet {
  nombre: string;
  piezas: EquippedPiece[];
}

// Cosmic Harmony ("heaven") -- 4 circulos fijos, cada uno con su progreso propio. No hay
// nombres oficiales confirmados para los 4 circulos, se muestran como "Circulo 1".."4".
export interface CosmicHarmonyCircle {
  circle: number;
  value: number;
  total: number;
}

// Dragon Artifact ("dragon") -- NO es un set de piezas equipadas con nombre/icono (eso ya
// lo cubre CharacterSummary.dragonArtifact, que viene de otro endpoint distinto). Este es
// el sistema de "huecos" (holes) del Dragon Artifact: 6 huecos fijos, cada uno con su
// propio grado y cantidad de mejora. code:60005/data:[] = la cuenta todavia no desbloqueo
// este contenido (estado normal, no error).
export interface DragonArtifactHole {
  hole: number;
  grade: number;
  count: number;
}

// Relic / "Mystique" ("holystuff") -- 5 relics fijas siempre presentes (mismo set de
// nombres en cualquier cuenta); grado null = todavia no la tiene/mejoro.
export interface RelicInfo {
  nombre: string;
  grado: number | null;
}

// Skills de clase ("skills") -- lista fija de habilidades de la clase del personaje, cada
// una con su nivel (0 = no usada/invertida).
export interface SkillInfo {
  nombre: string;
  nivel: number;
}

// Puzzle ("holypuzzle") -- 4 puzzles fijos, cada uno con progreso de piezas completadas.
export interface PuzzleProgress {
  nombre: string;
  completado: number;
  total: number;
}

// Ultima venta de la cuenta ("tradehistory") -- precio en WEMIX (mismo campo/unidad que
// precioWemix en el resto de la app) de la venta mas reciente, si la cuenta ya se
// revendio alguna vez. tradeTimestamp es epoch en segundos.
export interface LastSaleInfo {
  priceWemix: number;
  tradeTimestamp: number;
}
