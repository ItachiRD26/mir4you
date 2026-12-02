import dns from "node:dns";
import type {
  CodexCategory,
  CombatStats,
  CosmicHarmonyCircle,
  DragonArtifactHole,
  EquippedPiece,
  GearPiece,
  LastSaleInfo,
  ListCandidate,
  LoadoutSet,
  MaterialBreakdown,
  MatchItem,
  PotentialInfo,
  PuzzleProgress,
  RelicInfo,
  SkillInfo,
  SpiritInfo,
  SpiritPortrait,
  TrainingManual,
  WatcherConfig,
} from "./types";
import { computeTradeableItemIds, getItemMatcher, inferGearTradeable } from "./presets";
import { parseStatNumber } from "./pvpStats";
import { BUILDING_DEFS } from "./buildingLevels";
import { getCachedOrFetch } from "./engine/detailCache";
import { nftCacheCol, type NftCacheDoc } from "./firebase/collections";

// webapi.mir4global.com y wemixplay.com resuelven mal por IPv6 en muchas redes: el
// primer intento de conexion se queda colgado ~10s probando IPv6 antes de caer a IPv4 y
// funcionar bien. Esto fuerza a Node a probar IPv4 primero siempre, sin depender de una
// bandera de linea de comandos (asi queda andando igual en npm run dev, npm run watch,
// y en produccion).
dns.setDefaultResultOrder("ipv4first");

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const API_HEADERS = {
  Referer: "https://www.xdraco.com/",
  Accept: "application/json, text/plain, */*",
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
};

const MIR4_CHARACTER_CONTRACT = "0x1dbf9b33e59972ed753cae1423f4f23deec70cc9";

interface SaleListStatEntry {
  statName: string;
  statValue: number;
}

interface SaleListItem {
  seq: number;
  transportID: number;
  nftID: string;
  lv: number;
  class: number;
  powerScore: number;
  price: number;
  stat?: SaleListStatEntry[];
}

// nft/lists ya trae estas 6 stats de combate por cada listado, sin costo extra de
// request -- las usa la busqueda PvP para filtrar por ataque/defensa sin tener que
// inspeccionar cada cuenta en detalle.
function parseStats(entries: SaleListStatEntry[] | undefined): CombatStats {
  const byName = new Map((entries ?? []).map((e) => [e.statName, e.statValue]));
  return {
    hp: byName.get("HP") ?? 0,
    mp: byName.get("MP") ?? 0,
    physAtk: byName.get("PHYS ATK") ?? 0,
    spellAtk: byName.get("Spell ATK") ?? 0,
    physDef: byName.get("PHYS DEF") ?? 0,
    spellDef: byName.get("Spell DEF") ?? 0,
  };
}

interface SaleListResponse {
  code: number;
  data: {
    totalCount: number;
    more: number;
    lists: SaleListItem[];
  };
}

interface InventoryItem {
  itemID: string;
  stack: number;
  itemName: string;
  grade: string;
  mainType: number;
  itemPath: string;
  tier: string;
}

interface InventoryResponse {
  code: number;
  data: InventoryItem[];
}

interface EquipItem {
  itemIdx: string;
  itemName: string;
  itemPath: string;
  grade: string;
  tier: string;
  itemType: string; // "mainType_subType", ej. "2_7" = arma, "3_1" = armadura
}

interface SummaryResponse {
  code: number;
  data: {
    character: {
      name: string;
      worldName: string;
      transportID: string;
      class: string;
      level: string;
    };
    nftID: string;
    price: number;
    equipItem: Record<string, EquipItem>;
  };
}

interface AssetsResponse {
  code: number;
  data: Record<string, string | number>;
}

// La API de MIR4 es inestable: la misma cuenta puede fallar con "fetch failed" en un
// intento y responder bien en el siguiente, sin que cambie nada de nuestro lado
// (confirmado probando la misma cuenta 2 veces seguidas). Reintentamos un par de veces
// antes de darnos por vencidos, en vez de hacer que el usuario note el error y reintente
// a mano.
async function fetchJson<T>(url: string, attempts = 3): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      // nft/character/inven puede tardar 5-7s normalmente (no esta colgado, el endpoint
      // es asi de lento) -- un timeout corto corta pedidos que iban a terminar bien.
      const res = await fetch(url, { headers: API_HEADERS, signal: AbortSignal.timeout(20000) });
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return (await res.json()) as T;
    } catch (err) {
      lastError = err;
      if (i < attempts - 1) await sleep(1500);
    }
  }
  // Bug real reportado por el dueño (dic 2026: "analizar cuenta falla????", el server de
  // MIR4 andaba inestable) -- hasta aca, el mensaje que le llegaba al usuario era el error
  // tecnico crudo ("fetch failed", sin mas contexto, via analizar/page.tsx -> api/analyze/
  // route.ts, que devuelve err.message tal cual). Se agotaron los 3 reintentos de arriba,
  // asi que esto ya es un fallo real de conexion, no un hiccup puntual -- se envuelve en un
  // mensaje que el usuario pueda entender, conservando el error original como "cause" para
  // que siga apareciendo completo en los logs del servidor.
  throw new Error("La API de MIR4 no está respondiendo ahora mismo -- probá de nuevo en unos minutos.", {
    cause: lastError,
  });
}

function buildListUrl(
  config: WatcherConfig,
  classId: number,
  priceMinWemix: number,
  priceMaxWemix: number,
  page: number,
): string {
  const url = new URL("https://webapi.mir4global.com/nft/lists");
  url.searchParams.set("listType", "sale");
  url.searchParams.set("class", String(classId));
  url.searchParams.set("levMin", String(config.levelMin));
  url.searchParams.set("levMax", String(config.levelMax));
  url.searchParams.set("powerMin", "0");
  url.searchParams.set("powerMax", "0");
  url.searchParams.set("priceMin", String(Math.max(0, Math.floor(priceMinWemix))));
  url.searchParams.set("priceMax", String(Math.max(1, Math.ceil(priceMaxWemix))));
  url.searchParams.set("sort", "latest");
  url.searchParams.set("page", String(page));
  url.searchParams.set("languageCode", "en");
  return url.toString();
}

// La API de MIR4 solo acepta UN "class" por pedido (no una lista) -- para multi-seleccion
// de clase (pedido explicito del dueño, nov 2026: "poder filtrar mas de un servidor o
// clases juntas") se escanea una vez POR clase elegida y se mergea, en vez de pedir
// "todas" (class=0) y filtrar en el cliente: para un usuario que elige 2 de 7 clases, esto
// es bastante mas barato (solo pagina por el pool de esas 2 clases, no por el de las 7).
async function scanSaleListForClass(
  config: WatcherConfig,
  classId: number,
  priceMinWemix: number,
  priceMaxWemix: number,
  candidates: ListCandidate[],
  seenSeq: Set<number>,
): Promise<void> {
  let page = 1;

  // Bug real encontrado el 2026-11-08 (reporte del usuario: una busqueda de $9-$2000 que
  // antes encontraba ~400 candidatos de repente encontraba solo 20 -- justo el tamaño de
  // UNA pagina): la API de MIR4 sigue inestable (ver flakiness documentada todo este dia
  // de sesion) y a veces una pagina intermedia devuelve un {code: != 200} de forma
  // transitoria (no es "se termino la lista", es un hiccup momentaneo). Antes esto
  // cortaba la paginacion entera en silencio, dejando la busqueda con un pool truncado
  // sin que nadie se entere. Ahora reintenta esa MISMA pagina unas veces antes de darse
  // por vencido -- recien ahi se trata como fin real de la lista.
  const MAX_PAGE_RETRIES = 4;
  while (true) {
    let res: SaleListResponse | null = null;
    for (let attempt = 1; attempt <= MAX_PAGE_RETRIES; attempt++) {
      const candidate = await fetchJson<SaleListResponse>(buildListUrl(config, classId, priceMinWemix, priceMaxWemix, page));
      if (candidate.code === 200) {
        res = candidate;
        break;
      }
      if (attempt < MAX_PAGE_RETRIES) await sleep(2000);
    }
    if (!res) break;

    for (const item of res.data.lists) {
      if (seenSeq.has(item.seq)) continue;
      if (item.lv < config.levelMin || item.lv > config.levelMax) continue;
      if (item.price < priceMinWemix || item.price > priceMaxWemix) continue;
      if (item.powerScore < config.minPowerScore) continue;
      seenSeq.add(item.seq);
      candidates.push({
        id: String(item.seq),
        transportID: item.transportID,
        nftID: item.nftID,
        url: `https://www.xdraco.com/nft/trade/${item.seq}`,
        level: item.lv,
        classId: item.class,
        powerScore: item.powerScore,
        priceWemix: item.price,
        stats: parseStats(item.stat),
      });
    }

    if (!res.data.more || res.data.lists.length === 0) break;
    page++;
    if (page > 20) break; // sanity cap
  }
}

export async function scanSaleList(
  config: WatcherConfig,
  priceMinWemix: number,
  priceMaxWemix: number,
): Promise<ListCandidate[]> {
  const candidates: ListCandidate[] = [];
  const seenSeq = new Set<number>();
  // classIds vacio = "Todas" (equivalente al viejo classId=0) -- un solo pase con class=0.
  const classesToScan = config.classIds.length > 0 ? config.classIds : [0];
  for (const classId of classesToScan) {
    await scanSaleListForClass(config, classId, priceMinWemix, priceMaxWemix, candidates, seenSeq);
  }
  return candidates;
}

export interface InventoryInspection {
  count: number;
  items: MatchItem[];
  slotsUsed: number;
}

// Legendaria primero, despues Epica, Rara, Poco Comun, Comun -- mismo orden que ya usa
// el panel de filtros (grado "5" = mayor rareza). Dentro de una misma rareza, el que
// tiene mas cantidad va primero.
function byRarityThenQuantity(a: MatchItem, b: MatchItem): number {
  const gradeDiff = (Number(b.grado) || 0) - (Number(a.grado) || 0);
  if (gradeDiff !== 0) return gradeDiff;
  return b.cantidad - a.cantidad;
}

// Bug real encontrado el 2026-11-08 (reporte del usuario: busqueda de Equipamiento
// Legendario con cantidad minima 1 nunca encontraba nada, ni en cuentas confirmadas que
// SI tenian equipo Legendario suelto): el campo "stack" de la API es la pila real para
// materiales apilables (ej. 4297, 37263), pero los items UNICOS -- equipo (mainType
// 2/3/4/20/22/24/26/27), Magic Stone (mainType 8) y Mystical Piece (mainType 21) -- no se
// apilan y la API siempre les devuelve stack=0 aunque la cuenta SI tenga la pieza. Contar
// esos como 0 copias hacia que ninguna busqueda con cantidad minima >=1 pudiera pasar
// nunca para equipo/piedras magicas/mystical pieces, sin importar cuanto tuviera la
// cuenta. Confirmado contra datos reales: ninguna de las 477 entradas de materiales de
// verdad en una cuenta de prueba tenia stack=0, solo las unicas (equipo/Magic Stone/
// Mystical Piece) -- "stack || 1" es seguro para los materiales de verdad (su stack real
// nunca es 0 ahi) y corrige los unicos (cada entrada en el inventario ya implica que la
// cuenta tiene al menos 1).
function aggregateByName(items: InventoryItem[]): MatchItem[] {
  const byName = new Map<string, MatchItem>();
  for (const item of items) {
    const existing = byName.get(item.itemName);
    if (existing) {
      existing.cantidad += item.stack || 1;
    } else {
      byName.set(item.itemName, {
        nombre: item.itemName,
        icono: item.itemPath,
        cantidad: item.stack || 1,
        grado: item.grade,
      });
    }
  }
  return [...byName.values()].sort((a, b) => b.cantidad - a.cantidad);
}

// Desglose de TODO lo que no es equipo (armas/armaduras/accesorios ya se muestran aparte
// como gear/looseGear) -- antes filtraba por el preset "craftable-materials" (un
// subconjunto pensado para el selector de busqueda), lo que dejaba afuera summon
// tickets, forsaken badges, invocaciones de boss, tomos de habilidad, etc. Analizar tiene
// que mostrar la cuenta completa, no un subconjunto curado, asi que aca no se filtra por
// ningun preset ni rareza -- si esta en el inventario y no es equipo, aparece. NO filtra
// por comerciable/bound como tradeableItems, al contrario: muestra todo y separa cuanto
// de cada uno es comerciable vs bound, para que se vea la composicion completa sin que
// el toggle de "solo comerciable" esconda nada.
function buildCraftingMaterialBreakdown(
  items: InventoryItem[],
  tradeableIds: Set<string>,
): MaterialBreakdown[] {
  const byKey = new Map<string, MaterialBreakdown>();
  for (const item of items) {
    if (EQUIPMENT_MAIN_TYPES.has(item.mainType)) continue;
    const key = `${item.itemName}__${item.grade}`;
    const existing = byKey.get(key);
    // "|| 1", no "|| 0": Magic Stone (mainType 8) y Mystical Piece (mainType 21) no son
    // equipo pero tampoco se apilan -- misma razon que en aggregateByName mas arriba.
    const stack = item.stack || 1;
    const isTradeable = tradeableIds.has(item.itemID);
    if (existing) {
      if (isTradeable) existing.comerciable += stack;
      else existing.bound += stack;
    } else {
      byKey.set(key, {
        nombre: item.itemName,
        icono: item.itemPath,
        grado: item.grade,
        comerciable: isTradeable ? stack : 0,
        bound: isTradeable ? 0 : stack,
      });
    }
  }
  return [...byKey.values()]
    .filter((m) => m.comerciable + m.bound > 0)
    .sort((a, b) => (Number(b.grado) || 0) - (Number(a.grado) || 0) || b.comerciable + b.bound - (a.comerciable + a.bound));
}

// Cada ItemFilter de la config es un objeto independiente con su propia cantidad
// minima y su propio rol (filter.required). La cuenta matchea si TODOS los filtros
// marcados "required" se cumplen (AND) Y, si hay algun filtro opcional, al menos UNO de
// esos se cumple tambien (OR) -- esto generaliza el viejo matchMode global "any"/"all"
// (sin ningun required = "any" de toda la vida; todos required = "all") permitiendo
// mezclar ambos modos en una sola busqueda, que es lo que hace falta para combinar
// categorias de items distintas (ej. "TIENE que tener X, y aparte con que tenga Y o Z
// alcanza"). El resultado combina los items de los filtros que SI se cumplieron (asi se
// ve por que matcheo).
export async function inspectInventory(
  transportID: number,
  config: WatcherConfig,
): Promise<InventoryInspection> {
  const url = `https://webapi.mir4global.com/nft/character/inven?transportID=${transportID}&languageCode=en`;
  // Bug real encontrado el 2026-11-08 (reporte del usuario: una cuenta confirmada que
  // SIGUE publicada y matcheo en una busqueda angosta desaparecio en una busqueda mas
  // ancha que la tendria que haber incluido igual): mismo patron que el bug de
  // scanSaleList de mas arriba -- un {code: != 200} transitorio de la API hacia que esta
  // cuenta se tratara como "inventario vacio" (0 items, no matchea nada) en silencio, sin
  // reintentar, en vez de tratarse como lo que es: un fallo momentaneo de red. Reintenta
  // antes de rendirse.
  let res: InventoryResponse | null = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    const candidate = await fetchJson<InventoryResponse>(url);
    if (candidate.code === 200) {
      res = candidate;
      break;
    }
    if (attempt < 3) await sleep(1500);
  }
  if (!res) return { count: 0, items: [], slotsUsed: 0 };

  const slotsUsed = res.data.length;
  // Se calcula una sola vez para toda la cuenta; cada filtro decide por su cuenta si lo
  // usa o no (filter.onlyTradeable), porque no todos los items tienen version
  // comerciable -- los Summon Ticket y el Wayfarer Travel Pass, por ejemplo, son bound
  // siempre, asi que exigirles "solo comerciable" los deja afuera para siempre.
  //
  // Bug real encontrado el 2026-11-09 (reporte del usuario: piezas de Dragon Artifact NO
  // comerciables aparecian en busquedas con "solo comerciable" marcado): computeTradeableItemIds
  // infiere lo comerciable comparando DOS copias del mismo nombre (una chica=comerciable,
  // una que se acumula=bound) -- funciona perfecto para materiales que se apilan, pero el
  // equipo es unico por cuenta (una sola copia de cada pieza), asi que esa funcion
  // practicamente NUNCA encuentra un par para el equipo (confirmado: 0 de 46 piezas en
  // una cuenta real). Cuando por pura coincidencia una cuenta SI tiene 2 copias del mismo
  // nombre de equipo (un drop duplicado, por ejemplo), el heuristico las marca igual que
  // a un material, sin relacion real con si esa pieza puntual es comerciable -- de ahi el
  // bug. El equipo ya tiene su propio heuristico confirmado (inferGearTradeable, el mismo
  // que usa Analizar Cuenta) -- ahora se usa aca tambien, por tipo de item.
  const tradeableIds = computeTradeableItemIds(res.data);
  const isItemTradeable = (item: InventoryItem) =>
    EQUIPMENT_MAIN_TYPES.has(item.mainType) ? inferGearTradeable(item.itemID, item.mainType) : tradeableIds.has(item.itemID);

  const filterResults = config.itemFilters.map((filter) => {
    const matches = getItemMatcher(filter.presetId, filter.customSearchTerm, filter.targetGrades, filter.targetTiers);
    const eligible = filter.onlyTradeable ? res.data.filter((item) => isItemTradeable(item)) : res.data;
    const matched = aggregateByName(eligible.filter((item) => matches(item)));
    const count = matched.reduce((sum, item) => sum + item.cantidad, 0);
    return { matched, passed: count >= filter.minQuantity, required: filter.required };
  });

  if (config.itemFilters.length === 0) return { count: 0, items: [], slotsUsed };

  const requiredPassed = filterResults.filter((r) => r.required).every((r) => r.passed);
  const optionalResults = filterResults.filter((r) => !r.required);
  const optionalPassed = optionalResults.length === 0 || optionalResults.some((r) => r.passed);
  if (!requiredPassed || !optionalPassed) return { count: 0, items: [], slotsUsed };

  const relevant = filterResults.filter((r) => r.passed);
  const byName = new Map<string, MatchItem>();
  for (const { matched } of relevant) {
    for (const item of matched) {
      const existing = byName.get(item.nombre);
      if (existing) {
        existing.cantidad += item.cantidad;
      } else {
        byName.set(item.nombre, { ...item });
      }
    }
  }

  // Sin tope: antes se cortaba a los primeros 6 (MAX_PREVIEW_ITEMS), lo que escondia
  // materiales/libros reales que SI matchearon. El orden (mayor rareza primero, despues
  // mayor cantidad) ya pone lo mas importante arriba -- ahora con la fila expandible de
  // la tabla de resultados no hace falta cortar la lista para que se vea prolijo.
  const items = [...byName.values()].sort(byRarityThenQuantity);
  const count = items.reduce((sum, item) => sum + item.cantidad, 0);

  return { count, items, slotsUsed };
}

// mainType 2/3/4 = arma/armadura/accesorio (el "loadout" visible, no piedras magicas ni
// piezas de espiritu sueltas -- esas son decenas de gemas chiquitas, no sirven de preview).
const CORE_EQUIPMENT_TYPES = ["2_", "3_", "4_", "20_"]; // 20_ = aljaba (quiver)
// Confirmado contra datos reales (cuenta Thullzb, sesion anterior): 22_ = set Dragon
// Artifact / Majestic, 24_ = armas TE legendarias con nombre propio.
const DRAGON_ARTIFACT_TYPE_PREFIX = "22_";
const TE_WEAPON_TYPE_PREFIX = "24_";
// Mismo mainType que ya usa el preset "equipment" de lib/presets.ts (ver ese archivo para
// el detalle de cada tipo) -- este Set estaba desactualizado (solo 2/3/4, sin el resto),
// lo que hacia que sub-armas/Dragon Artifact/armas TE/accesorios Ancient Treasure/Great
// Treasure NO aparecieran en looseGear (Analizar cuenta) y cayeran mal clasificados en el
// desglose de materiales en su lugar. Corregido 2026-11-08 junto con el bug de cantidad
// (ver aggregateByName).
const EQUIPMENT_MAIN_TYPES = new Set([2, 3, 4, 20, 22, 24, 26, 27]);

export interface CharacterSummary {
  gear: GearPiece[];
  dragonArtifact: EquippedPiece[];
  teWeapons: EquippedPiece[];
  servidor: string;
  transportID: number;
  nftID: string;
  nombre: string;
  nivel: number;
  clase: number;
  precioWemix: number;
}

const EMPTY_SUMMARY: CharacterSummary = {
  gear: [],
  dragonArtifact: [],
  teWeapons: [],
  servidor: "",
  transportID: 0,
  nftID: "",
  nombre: "",
  nivel: 0,
  clase: 0,
  precioWemix: 0,
};

async function fetchCharacterSummaryRaw(seq: string): Promise<CharacterSummary> {
  // seq puede venir directo de lo que el usuario pego en Analizar (ver extractSeq arriba --
  // si no matchea el patron de "numero al final" devuelve el input tal cual) -- encodeURIComponent
  // evita que un "&" o "=" sueltos en ese texto inyecten/pisen otros query params de esta URL
  // (auditoria de seguridad dic 2026).
  const url = `https://webapi.mir4global.com/nft/character/summary?seq=${encodeURIComponent(seq)}&languageCode=en`;
  const res = await fetchJson<SummaryResponse>(url);
  if (res.code !== 200) return EMPTY_SUMMARY;

  const allPieces = Object.values(res.data.equipItem ?? {});

  const gear = allPieces
    .filter((piece) => CORE_EQUIPMENT_TYPES.some((prefix) => piece.itemType?.startsWith(prefix)))
    .map((piece) => ({
      nombre: piece.itemName,
      icono: piece.itemPath,
      grado: piece.grade,
      tier: piece.tier ?? "0",
      comerciable: inferGearTradeable(piece.itemIdx, Number(piece.itemType?.split("_")[0]) || 0),
    }));

  // Dragon Artifact y armas TE: deduplicadas por nombre (la misma pieza puede aparecer
  // en varios slots/variantes del objeto equipItem).
  const dedupeByName = (pieces: EquipItem[]): EquippedPiece[] => {
    const byName = new Map<string, EquipItem>();
    for (const p of pieces) if (p.itemName) byName.set(p.itemName, p);
    return [...byName.values()].map((p) => ({ nombre: p.itemName, icono: p.itemPath, grado: p.grade, tier: 0, mejora: 0 }));
  };

  const dragonArtifact = dedupeByName(allPieces.filter((p) => p.itemType?.startsWith(DRAGON_ARTIFACT_TYPE_PREFIX)));
  const teWeapons = dedupeByName(allPieces.filter((p) => p.itemType?.startsWith(TE_WEAPON_TYPE_PREFIX)));

  return {
    gear,
    dragonArtifact,
    teWeapons,
    servidor: res.data.character?.worldName ?? "",
    transportID: Number(res.data.character?.transportID) || 0,
    nftID: res.data.nftID ?? "",
    nombre: res.data.character?.name ?? "",
    nivel: Number(res.data.character?.level) || 0,
    clase: Number(res.data.character?.class) || 0,
    precioWemix: res.data.price ?? 0,
  };
}

export async function fetchCharacterSummary(seq: string): Promise<CharacterSummary> {
  try {
    return await fetchCharacterSummaryRaw(seq);
  } catch {
    return EMPTY_SUMMARY; // decorativo dentro del ciclo, no debe tumbarlo
  }
}

// "Recursos" de cuenta (Copper, Energy, Darksteel, Speed-ups, Dragon Jade, Ancient
// Coins, Dragonsteel) -- es la pestaña "Resource" que xdraco.com muestra en la pagina
// del personaje. NO sale en nft/character/inven (no son items, son monedas/contadores
// de cuenta); hay un endpoint aparte para esto.
export async function fetchAccountResources(transportID: number): Promise<Record<string, number>> {
  try {
    const url = `https://webapi.mir4global.com/nft/character/assets?transportID=${transportID}&languageCode=en`;
    const res = await fetchJson<AssetsResponse>(url);
    if (res.code !== 200) return {};

    const resources: Record<string, number> = {};
    for (const [key, value] of Object.entries(res.data)) {
      resources[key] = Number(value) || 0;
    }
    return resources;
  } catch {
    return {};
  }
}

interface PotentialResponse {
  code: number;
  data: {
    total: number;
    totalMax: number;
    hunting: number;
    huntingMax: number;
    pvp: number;
    pvpMax: number;
    secondary: number;
    secondaryMax: number;
  };
}

const EMPTY_POTENTIAL: PotentialInfo = {
  total: 0,
  totalMax: 0,
  hunting: 0,
  huntingMax: 0,
  pvp: 0,
  pvpMax: 0,
  secondary: 0,
  secondaryMax: 0,
};

// Puntos de "Potential" invertidos -- confirmado contra datos reales que usa transportID
// (no seq) como identificador, igual que inven/summary/assets.
export async function fetchCharacterPotential(transportID: number): Promise<PotentialInfo> {
  try {
    const url = `https://webapi.mir4global.com/nft/character/potential?transportID=${transportID}&languageCode=en`;
    const res = await fetchJson<PotentialResponse>(url);
    if (res.code !== 200) return EMPTY_POTENTIAL;
    return { ...res.data };
  } catch {
    return EMPTY_POTENTIAL;
  }
}

interface CodexResponse {
  code: number;
  data: Record<string, { codexName: string; totalCount: string; completed: string; inprogress: string }>;
}

// Codex Completion -- confirmado contra datos reales, 5 categorias tipicas (Character,
// Reputation, Server, Time Limited, Magical Soul Orb).
export async function fetchCharacterCodex(transportID: number): Promise<CodexCategory[]> {
  try {
    const url = `https://webapi.mir4global.com/nft/character/codex?transportID=${transportID}&languageCode=en`;
    const res = await fetchJson<CodexResponse>(url);
    if (res.code !== 200) return [];
    return Object.values(res.data).map((c) => ({
      nombre: c.codexName,
      total: Number(c.totalCount) || 0,
      completado: Number(c.completed) || 0,
      enProgreso: Number(c.inprogress) || 0,
    }));
  } catch {
    return [];
  }
}

// Suma el "completado" de todas las categorias de Codex en un solo numero -- lo que un
// usuario quiere decir con "cuanto codice tiene" la cuenta, sin tener que leer cada
// categoria por separado.
export function sumCodexCompleted(categories: CodexCategory[]): number {
  return categories.reduce((sum, c) => sum + c.completado, 0);
}

interface StatsResponse {
  code: number;
  data: { lists: { statName: string; statValue: string }[] };
}

// nft/character/stats (con "s", distinto de nft/character/summary) -- confirmado en
// vivo, devuelve 68 stats de combate+utilidad (Precision/Evasion/Crit/amplificadores de
// daño/resistencias a control/etc), lo mismo que xdraco muestra en el detalle de un
// listado. No viene gratis en nft/lists como los 6 basicos -- es un request aparte por
// cuenta. Devuelve un mapa statName->numero ya parseado (ver parseStatNumber).
export async function fetchCharacterAdvancedStats(transportID: number): Promise<Record<string, number>> {
  try {
    const url = `https://webapi.mir4global.com/nft/character/stats?transportID=${transportID}&languageCode=en`;
    const res = await fetchJson<StatsResponse>(url);
    if (res.code !== 200) return {};
    const map: Record<string, number> = {};
    for (const entry of res.data.lists) {
      map[entry.statName] = parseStatNumber(entry.statValue);
    }
    return map;
  } catch {
    return {};
  }
}

interface BuildingResponse {
  code: number;
  data: Record<string, { buildingName: string; buildingLevel: string }>;
}

// Niveles de los edificios de Conquista (Mina, Forja, Torre de Conquista, etc) --
// endpoint nuevo, no documentado en ningun lado hasta ahora, encontrado inspeccionando el
// bundle JS de xdraco.com (ver memoria xdraco-mir4-api para como se encontro). "items" en
// la respuesta cruda es un array sin relacion (no un edificio mas), se ignora -- se mapea
// por buildingId fijo contra BUILDING_DEFS en vez de iterar Object.entries a ciegas.
export async function fetchCharacterBuilding(transportID: number): Promise<Record<string, number>> {
  try {
    const url = `https://webapi.mir4global.com/nft/character/building?transportID=${transportID}&languageCode=en`;
    const res = await fetchJson<BuildingResponse>(url);
    if (res.code !== 200) return {};
    const out: Record<string, number> = {};
    for (const def of BUILDING_DEFS) {
      const entry = res.data[def.buildingId];
      out[def.key] = entry ? Number(entry.buildingLevel) || 0 : 0;
    }
    return out;
  } catch {
    return {};
  }
}

interface TrainingResponse {
  code: number;
  data: Record<string, { forceIdx: string; forceLevel: string; forceName: string }>;
}

// Manuales de entrenamiento (Force/Constitucion) -- "Muscle Strength Manual", "Nine Yin
// Manual", etc, cada uno con su nivel.
export async function fetchCharacterTraining(transportID: number): Promise<TrainingManual[]> {
  try {
    const url = `https://webapi.mir4global.com/nft/character/training?transportID=${transportID}&languageCode=en`;
    const res = await fetchJson<TrainingResponse>(url);
    if (res.code !== 200) return [];
    return Object.values(res.data)
      .map((m) => ({ nombre: m.forceName, nivel: Number(m.forceLevel) || 0 }))
      .filter((m) => m.nivel > 0);
  } catch {
    return [];
  }
}

interface SpiritPortraitRaw {
  transcend: number;
  grade: number;
  petName: string;
  petOrigin: string;
  iconPath: string;
}

interface SpiritResponse {
  code: number;
  data: {
    equip: Record<string, Record<string, SpiritPortraitRaw>>;
    inven: SpiritPortraitRaw[];
  };
}

function mapSpiritPortrait(p: SpiritPortraitRaw): SpiritPortrait {
  return { nombre: p.petName, origen: p.petOrigin, grado: p.grade, icono: p.iconPath };
}

// "Spirit" = las mascotas de MIR4 (no se llaman "Pet" en la API). equip trae varios
// sets (filas numeradas, hasta 5 por set); inven son las que tiene sin equipar.
export async function fetchCharacterSpirit(transportID: number): Promise<SpiritInfo> {
  try {
    const url = `https://webapi.mir4global.com/nft/character/spirit?transportID=${transportID}&languageCode=en`;
    const res = await fetchJson<SpiritResponse>(url);
    if (res.code !== 200) return { setsEquipados: [], coleccion: [] };
    const setsEquipados = Object.values(res.data.equip ?? {}).map((set) =>
      Object.values(set).map(mapSpiritPortrait),
    );
    const coleccion = (res.data.inven ?? []).map(mapSpiritPortrait);
    return { setsEquipados, coleccion };
  } catch {
    return { setsEquipados: [], coleccion: [] };
  }
}

interface SetEquipItemRaw {
  itemName: string;
  itemPath: string;
  grade: string;
  tier?: number | string;
  tranceStep?: number | string;
}

interface SetEquipResponse {
  code: number;
  data: { equipItem: Record<string, Record<string, SetEquipItemRaw>>; totalSetCount?: number };
}

function mapSetEquip(raw: SetEquipItemRaw): EquippedPiece {
  return {
    nombre: raw.itemName,
    icono: raw.itemPath,
    grado: raw.grade,
    tier: Number(raw.tier) || 0,
    mejora: Number(raw.tranceStep) || 0,
  };
}

async function fetchSetEquip(transportID: number, endpoint: string, setLabel: string): Promise<LoadoutSet[]> {
  try {
    const url = `https://webapi.mir4global.com/nft/character/${endpoint}?transportID=${transportID}&languageCode=en`;
    const res = await fetchJson<SetEquipResponse>(url);
    if (res.code !== 200) return [];
    return Object.values(res.data.equipItem ?? {}).map((set, i) => ({
      nombre: `${setLabel} ${i + 1}`,
      piezas: Object.values(set)
        .map(mapSetEquip)
        .filter((p) => p.nombre),
    })).filter((s) => s.piezas.length > 0);
  } catch {
    return [];
  }
}

export function fetchCharacterMagicStones(transportID: number): Promise<LoadoutSet[]> {
  return fetchSetEquip(transportID, "magicstone", "Set");
}

export function fetchCharacterMysticalPieces(transportID: number): Promise<LoadoutSet[]> {
  return fetchSetEquip(transportID, "mysticalpiece", "Set");
}

interface HeavenResponse {
  code: number;
  data: { circle: Record<string, { circleValue: number; circleTotal: number }> };
}

// Cosmic Harmony -- endpoint nuevo encontrado 2026-11-19 inspeccionando el bundle JS de
// xdraco.com (ver memoria xdraco-mir4-api). Siempre devuelve 4 circulos (claves "1".."4");
// no hay nombre oficial para cada uno en ningun lado, se muestran genericos.
export async function fetchCharacterCosmicHarmony(transportID: number): Promise<CosmicHarmonyCircle[]> {
  try {
    const url = `https://webapi.mir4global.com/nft/character/heaven?transportID=${transportID}&languageCode=en`;
    const res = await fetchJson<HeavenResponse>(url);
    if (res.code !== 200) return [];
    return Object.entries(res.data.circle ?? {})
      .map(([key, c]) => ({ circle: Number(key) || 0, value: c.circleValue ?? 0, total: c.circleTotal ?? 0 }))
      .sort((a, b) => a.circle - b.circle);
  } catch {
    return [];
  }
}

interface DragonHoleRaw {
  HoleId: string;
  HoleGrade: string;
  HoleCount: string;
}

interface DragonResponse {
  code: number;
  data: Record<string, DragonHoleRaw> | [];
}

// Dragon Artifact ("dragon") -- endpoint nuevo encontrado 2026-11-19. Confirmado contra
// datos reales: NO es un listado de piezas equipadas (nombre/icono) sino 6 "huecos" fijos,
// cada uno con su propio grado y cantidad de mejora. code:60005 con data:[] es la cuenta
// todavia sin desbloquear este contenido -- estado normal, se trata igual que "vacio".
export async function fetchCharacterDragonArtifact(transportID: number): Promise<DragonArtifactHole[]> {
  try {
    const url = `https://webapi.mir4global.com/nft/character/dragon?transportID=${transportID}&languageCode=en`;
    const res = await fetchJson<DragonResponse>(url);
    if (res.code !== 200 || Array.isArray(res.data)) return [];
    return Object.values(res.data)
      .map((h) => ({ hole: Number(h.HoleId) || 0, grade: Number(h.HoleGrade) || 0, count: Number(h.HoleCount) || 0 }))
      .sort((a, b) => a.hole - b.hole);
  } catch {
    return [];
  }
}

interface MagicOrbItemRaw {
  itemName: string;
  itemPath: string;
  grade: string;
  tier?: number | string;
  itemLv?: number;
}

interface MagicOrbResponse {
  code: number;
  data: { activeDeck: number; equipItem: Record<string, Record<string, Record<string, MagicOrbItemRaw>>> };
}

// Magic Orb ("magicorb") -- endpoint nuevo encontrado 2026-11-19. La forma real es mucho
// mas anidada de lo que parecia al principio (equipItem["7"|"10"][deck][slot] = item, con
// hasta 10 decks guardados por cuenta) -- para mantener la pantalla simple solo se muestra
// el deck ACTIVO (activeDeck), aplanando ambos tipos de hueco ("7" y "10") en una sola
// lista de piezas equipadas, igual que un LoadoutSet mas.
export async function fetchCharacterMagicOrb(transportID: number): Promise<EquippedPiece[]> {
  try {
    const url = `https://webapi.mir4global.com/nft/character/magicorb?transportID=${transportID}&languageCode=en`;
    const res = await fetchJson<MagicOrbResponse>(url);
    if (res.code !== 200) return [];
    const activeDeck = String(res.data.activeDeck ?? 1);
    const pieces: EquippedPiece[] = [];
    for (const slotType of Object.values(res.data.equipItem ?? {})) {
      const deck = slotType[activeDeck];
      if (!deck) continue;
      for (const item of Object.values(deck)) {
        if (!item?.itemName) continue;
        pieces.push({ nombre: item.itemName, icono: item.itemPath, grado: item.grade, tier: Number(item.tier) || 0, mejora: 0 });
      }
    }
    return pieces;
  } catch {
    return [];
  }
}

interface HolyStuffResponse {
  code: number;
  data: Record<string, { HolyStuffName: string; Grade: string | null }>;
}

// Relic / "Mystique" ("holystuff") -- endpoint nuevo encontrado 2026-11-19. Confirmado
// contra 2 cuentas reales: siempre las mismas 5 relics (claves "1".."5"), Grade es null si
// todavia no se tiene/mejoro esa relic.
export async function fetchCharacterRelics(transportID: number): Promise<RelicInfo[]> {
  try {
    const url = `https://webapi.mir4global.com/nft/character/holystuff?transportID=${transportID}&languageCode=en`;
    const res = await fetchJson<HolyStuffResponse>(url);
    if (res.code !== 200) return [];
    return Object.entries(res.data ?? {})
      .sort(([a], [b]) => Number(a) - Number(b))
      .map(([, r]) => ({ nombre: r.HolyStuffName, grado: r.Grade === null || r.Grade === undefined ? null : Number(r.Grade) }));
  } catch {
    return [];
  }
}

interface SkillsResponse {
  code: number;
  data: { skillLevel: string; skillName: string }[];
}

// Skills de clase ("skills") -- endpoint nuevo encontrado 2026-11-19. Requiere el
// parametro "class" (el classId del personaje, ya disponible via summary.clase) -- sin el
// devuelve un error generico (code:60001), no la lista.
export async function fetchCharacterSkills(transportID: number, classId: number): Promise<SkillInfo[]> {
  try {
    const url = `https://webapi.mir4global.com/nft/character/skills?transportID=${transportID}&class=${classId}&languageCode=en`;
    const res = await fetchJson<SkillsResponse>(url);
    if (res.code !== 200) return [];
    return (res.data ?? []).map((s) => ({ nombre: s.skillName, nivel: Number(s.skillLevel) || 0 }));
  } catch {
    return [];
  }
}

interface SuccessionItemRaw {
  itemName?: string;
  itemPath?: string;
  grade?: string;
  tier?: number | string;
  tranceStep?: number | string;
}

interface SuccessionResponse {
  code: number;
  data: { equipItem: SuccessionItemRaw[] };
}

// Transferencia de equipo ("succession" en la API) -- endpoint nuevo encontrado
// 2026-11-19. Ninguna cuenta de prueba tenia piezas puestas (equipItem: []) -- el mapeo de
// campos de una pieza poblada es la mejor estimacion siguiendo el mismo patron que el
// resto de piezas equipadas (EquippedPiece), no una forma confirmada en vivo.
export async function fetchCharacterTransferenceEquipment(transportID: number): Promise<EquippedPiece[]> {
  try {
    const url = `https://webapi.mir4global.com/nft/character/succession?transportID=${transportID}&languageCode=en`;
    const res = await fetchJson<SuccessionResponse>(url);
    if (res.code !== 200) return [];
    return (res.data.equipItem ?? [])
      .filter((p) => p?.itemName)
      .map((p) => ({
        nombre: p.itemName ?? "",
        icono: p.itemPath ?? "",
        grado: p.grade ?? "",
        tier: Number(p.tier) || 0,
        mejora: Number(p.tranceStep) || 0,
      }));
  } catch {
    return [];
  }
}

interface HolyPuzzleResponse {
  code: number;
  data: { list: { PuzzleId: string; PuzzleName: string; CompletedPiece: string; PuzzlePiece: string }[] };
}

// Puzzle ("holypuzzle") -- endpoint nuevo encontrado 2026-11-19. Confirmado contra datos
// reales: siempre los mismos 4 puzzles (Hwayang/Haryeon/Yuwoon/Gangrim).
export async function fetchCharacterPuzzles(transportID: number): Promise<PuzzleProgress[]> {
  try {
    const url = `https://webapi.mir4global.com/nft/character/holypuzzle?transportID=${transportID}&languageCode=en`;
    const res = await fetchJson<HolyPuzzleResponse>(url);
    if (res.code !== 200) return [];
    return (res.data.list ?? [])
      .sort((a, b) => Number(a.PuzzleId) - Number(b.PuzzleId))
      .map((p) => ({ nombre: p.PuzzleName, completado: Number(p.CompletedPiece) || 0, total: Number(p.PuzzlePiece) || 0 }));
  } catch {
    return [];
  }
}

interface TradeHistoryResponse {
  code: number;
  data: { avg: number; lists?: { sellUserAddress: string; tradeTS: number; price: number }[] };
}

// Ultima venta ("tradehistory") -- endpoint nuevo encontrado 2026-11-19. OJO: usa
// "tokenID" (el nftID de la cuenta), no transportID, a diferencia de todos los demas
// endpoints de este archivo. "lists" viene ausente/vacio en cuentas que nunca se
// revendieron -- eso es normal, no error. El precio viene en WEMIX (confirmado contra
// datos reales: mismo rango que priceWemix/price en el resto de la API de listados), la
// conversion a USD de esto se hace con la cotizacion ACTUAL (no la historica al momento de
// esa venta, que no esta disponible).
export async function fetchLastSale(nftID: string): Promise<LastSaleInfo | null> {
  if (!nftID) return null;
  try {
    const url = `https://webapi.mir4global.com/nft/character/tradehistory?tokenID=${nftID}&languageCode=en`;
    const res = await fetchJson<TradeHistoryResponse>(url);
    if (res.code !== 200 || !res.data.lists || res.data.lists.length === 0) return null;
    // "lists" viene mas reciente primero (confirmado contra datos reales: tradeTS
    // descendente) -- se toma el primero, pero se ordena explicito por si alguna cuenta
    // lo devuelve en otro orden.
    const sorted = [...res.data.lists].sort((a, b) => b.tradeTS - a.tradeTS);
    const latest = sorted[0];
    return { priceWemix: latest.price ?? 0, tradeTimestamp: latest.tradeTS ?? 0 };
  } catch {
    return null;
  }
}

export async function isNftStillListed(nftID: string): Promise<boolean> {
  try {
    const res = await fetch(
      `https://wemixplay.com/nft/marketplace/detail/${MIR4_CHARACTER_CONTRACT}/${nftID}`,
      { headers: API_HEADERS, signal: AbortSignal.timeout(10000) },
    );
    if (res.status === 404) return false;
    if (!res.ok) return true; // unexpected status: don't discard a possible match

    const html = await res.text();
    const statusMatch = html.match(/Tag_text__\w+">([^<]*)<\/em>/);
    if (statusMatch && statusMatch[1].trim() === "Sold") return false;
    return true;
  } catch {
    return true; // network hiccup: don't discard a possible match, let the user double-check
  }
}

export interface CharacterAnalysis {
  seq: string;
  nombre: string;
  nivel: number;
  clase: number;
  servidor: string;
  precioWemix: number;
  stillListed: boolean;
  slotsUsed: number;
  gear: GearPiece[];
  looseGear: GearPiece[];
  resources: Record<string, number>;
  tradeableItems: MatchItem[];
  craftingMaterials: MaterialBreakdown[];
  dragonArtifact: EquippedPiece[];
  teWeapons: EquippedPiece[];
  magicStoneSets: LoadoutSet[];
  mysticalPieceSets: LoadoutSet[];
  potential: PotentialInfo;
  training: TrainingManual[];
  codex: CodexCategory[];
  spirit: SpiritInfo;
  cosmicHarmony: CosmicHarmonyCircle[];
  dragonArtifactHoles: DragonArtifactHole[];
  magicOrb: EquippedPiece[];
  relics: RelicInfo[];
  skills: SkillInfo[];
  transferenceEquipment: EquippedPiece[];
  puzzles: PuzzleProgress[];
  lastSale: LastSaleInfo | null;
  // true cuando no se pudo traer nombre/equipo puesto (el resumen puntual de la API de
  // MIR4, ver analyzeCharacter abajo) y el resto del analisis se armo igual con lo que YA
  // teniamos guardado de esta cuenta (listado + detalle cacheado) -- pedido del dueño, dic
  // 2026: "no puedes tomar el id del url y mostrar toda la info de la cuenta que esta
  // guardada en la base de datos y ya?". nombre/servidor/gear/dragonArtifact/teWeapons
  // quedan vacios en ese caso -- son los UNICOS campos que de verdad no tienen sustituto en
  // cache, todo lo demas (inventario, potencial, piedras magicas, etc.) sigue siendo real.
  summaryUnavailable: boolean;
}

// Extrae el seq de una URL de xdraco ("https://www.xdraco.com/nft/trade/2369778") o lo
// toma tal cual si ya es un numero/string de seq.
export function extractSeq(input: string): string {
  const match = input.trim().match(/(\d+)\s*$/);
  return match ? match[1] : input.trim();
}

// Busca si esta cuenta ya aparece en nuestro propio cache de listados (ver writeListingBatch
// en lib/engine/catalogScan.ts) -- si esta, ya sabemos su transportID sin pegarle en vivo a
// xdraco. Pedido del dueño (dic 2026: "xdraco siempre anda jodido, necesito descargar
// todo... para que todos puedan ver la info siempre"): es el primer paso para que Analizar
// una cuenta que ya escaneamos no dependa de que la API de MIR4 este arriba en ese momento.
async function findListingBySeq(seq: string): Promise<ListCandidate | null> {
  try {
    const snap = await nftCacheCol.where("dataType", "==", "listing").get();
    for (const doc of snap.docs) {
      try {
        const candidate = JSON.parse((doc.data() as NftCacheDoc).payload) as ListCandidate;
        if (candidate.id === seq) return candidate;
      } catch {
        // doc puntual con payload corrupto -- se ignora, no tira abajo la busqueda
      }
    }
  } catch (err) {
    console.error(`analyzeCharacter: error buscando seq=${seq} en el cache de listados:`, err);
  }
  return null;
}

// Analisis a demanda de UNA cuenta puntual (no pasa por el filtro de precio/nivel/clase
// del ciclo automatico, el usuario pide la cuenta directamente). Muestra TODO lo
// comerciable que tiene, no solo lo que matchea algun preset configurado -- a diferencia
// de inspectInventory, que recorta a los itemFilters de la config.
export async function analyzeCharacter(seqOrUrl: string): Promise<CharacterAnalysis> {
  const seq = extractSeq(seqOrUrl);
  // Si la cuenta ya esta en nuestro cache de listados, el resumen (nombre/equipo puesto/
  // nivel/clase) tambien puede venir del cache -- lo escribe detailBackfill.ts cada vez
  // que procesa esta cuenta en su recorrida (ver backfillCharacterDetails abajo). Si todavia
  // no tiene summary cacheado, esto hace el pedido en vivo UNA vez y lo deja guardado para
  // la proxima.
  const cachedListing = await findListingBySeq(seq);

  let summary: CharacterSummary;
  let summaryUnavailable = false;
  try {
    summary = cachedListing
      ? await getCachedOrFetch(cachedListing.transportID, "summary", () => fetchCharacterSummaryRaw(seq))
      : await fetchCharacterSummaryRaw(seq);
  } catch (err) {
    // Pedido del dueño, dic 2026: "no puedes tomar el id del url y mostrar toda la info
    // de la cuenta que esta guardada en la base de datos y ya?" -- si esta cuenta YA esta
    // en nuestro catalogo (cachedListing), el resumen en vivo deja de ser obligatorio: se
    // arma uno "degradado" con lo que ya tenemos (nivel/clase/precio/transportID) y se
    // sigue de largo con TODO el resto del analisis (inventario, potencial, piedras
    // magicas, etc.), que no depende de este pedido para nada. Solo nombre/servidor/
    // equipo puesto quedan vacios -- son los unicos datos sin sustituto en cache. Si la
    // cuenta NI SIQUIERA esta en nuestro catalogo, no hay con que armar ese fallback, asi
    // que ahi si no queda otra que fallar de verdad.
    if (!cachedListing) throw err;
    console.error(
      `analyzeCharacter: no se pudo traer el resumen de transportID=${cachedListing.transportID}, se arma con lo que ya hay en cache:`,
      err,
    );
    summary = {
      transportID: cachedListing.transportID,
      nftID: cachedListing.nftID,
      nombre: "",
      nivel: cachedListing.level,
      clase: cachedListing.classId,
      servidor: "",
      precioWemix: cachedListing.priceWemix,
      gear: [],
      dragonArtifact: [],
      teWeapons: [],
    };
    summaryUnavailable = true;
  }

  return analyzeCharacterWithSummary(seq, summary, summaryUnavailable);
}

// Variante para detailBackfill.ts, que YA conoce el transportID (viene del listado que esta
// procesando) -- se salta por completo la busqueda de arriba y el pedido en vivo que
// analyzeCharacter necesitaria para resolverlo desde cero. Antes, detailBackfill llamaba a
// analyzeCharacter(candidate.url) tal cual: terminaba bajando el resumen completo (nombre/
// equipo puesto) en CADA vuelta igual, pero lo tiraba sin guardarlo -- de ahi que Analizar
// siguiera sin cache para ese dato aunque el backfill ya lo hubiera bajado hacia instantes.
export async function backfillCharacterDetails(candidate: ListCandidate): Promise<void> {
  const summary = await getCachedOrFetch(candidate.transportID, "summary", () =>
    fetchCharacterSummaryRaw(candidate.id),
  );
  await analyzeCharacterWithSummary(candidate.id, summary);
}

async function analyzeCharacterWithSummary(
  seq: string,
  summary: CharacterSummary,
  summaryUnavailable = false,
): Promise<CharacterAnalysis> {
  if (!summary.transportID) {
    throw new Error("No se encontro esa cuenta (verifica el seq o el link de xdraco)");
  }

  const invUrl = `https://webapi.mir4global.com/nft/character/inven?transportID=${summary.transportID}&languageCode=en`;
  const transportID = summary.transportID;
  // Read-through contra nft_cache (lib/engine/detailCache.ts) para todo lo que depende
  // solo del transportID -- comparte cache con lo que ya haya pedido una busqueda PvP/
  // Mineros/Legendarios de esta misma cuenta (mismos dataType: "potential"/"stats"/etc),
  // asi Analizar una cuenta que ya aparecio en una busqueda reciente no vuelve a pagar
  // esos requests. Queda afuera a proposito:
  //   - stillListed (isNftStillListed): es justo el dato mas sensible a frescura de toda
  //     la cuenta, cachearlo por horas podria mostrarle al usuario una cuenta vendida
  //     como si siguiera disponible.
  const [
    invRes,
    resources,
    stillListed,
    potential,
    training,
    codex,
    spirit,
    magicStoneSets,
    mysticalPieceSets,
    cosmicHarmony,
    dragonArtifactHoles,
    magicOrb,
    relics,
    skills,
    transferenceEquipment,
    puzzles,
    lastSale,
  ] = await Promise.all([
    getCachedOrFetch(transportID, "inventory", () => fetchJson<InventoryResponse>(invUrl)),
    getCachedOrFetch(transportID, "resources", () => fetchAccountResources(transportID)),
    summary.nftID ? isNftStillListed(summary.nftID) : Promise.resolve(true),
    getCachedOrFetch(transportID, "potential", () => fetchCharacterPotential(transportID)),
    getCachedOrFetch(transportID, "training", () => fetchCharacterTraining(transportID)),
    getCachedOrFetch(transportID, "codex", () => fetchCharacterCodex(transportID)),
    getCachedOrFetch(transportID, "spirit", () => fetchCharacterSpirit(transportID)),
    getCachedOrFetch(transportID, "magicstone", () => fetchCharacterMagicStones(transportID)),
    getCachedOrFetch(transportID, "mysticalpiece", () => fetchCharacterMysticalPieces(transportID)),
    getCachedOrFetch(transportID, "cosmicharmony", () => fetchCharacterCosmicHarmony(transportID)),
    getCachedOrFetch(transportID, "dragon", () => fetchCharacterDragonArtifact(transportID)),
    getCachedOrFetch(transportID, "magicorb", () => fetchCharacterMagicOrb(transportID)),
    getCachedOrFetch(transportID, "holystuff", () => fetchCharacterRelics(transportID)),
    getCachedOrFetch(transportID, "skills", () => fetchCharacterSkills(transportID, summary.clase)),
    getCachedOrFetch(transportID, "succession", () => fetchCharacterTransferenceEquipment(transportID)),
    getCachedOrFetch(transportID, "holypuzzle", () => fetchCharacterPuzzles(transportID)),
    getCachedOrFetch(transportID, "tradehistory", () => fetchLastSale(summary.nftID)),
  ]);

  const items = invRes.code === 200 ? invRes.data : [];
  const tradeableIds = computeTradeableItemIds(items);
  const tradeableItems = aggregateByName(items.filter((i) => tradeableIds.has(i.itemID)))
    .filter((i) => i.cantidad > 0)
    .sort(byRarityThenQuantity);

  const craftingMaterials = buildCraftingMaterialBreakdown(items, tradeableIds);

  const looseGear = items
    .filter((i) => EQUIPMENT_MAIN_TYPES.has(i.mainType))
    .map((i) => ({
      nombre: i.itemName,
      icono: i.itemPath,
      grado: i.grade,
      tier: i.tier ?? "0",
      comerciable: inferGearTradeable(i.itemID, i.mainType),
    }))
    .sort((a, b) => (Number(b.grado) || 0) - (Number(a.grado) || 0));

  return {
    seq,
    nombre: summary.nombre,
    nivel: summary.nivel,
    clase: summary.clase,
    servidor: summary.servidor,
    precioWemix: summary.precioWemix,
    stillListed,
    slotsUsed: items.length,
    gear: summary.gear,
    looseGear,
    resources,
    tradeableItems,
    craftingMaterials,
    dragonArtifact: summary.dragonArtifact,
    teWeapons: summary.teWeapons,
    magicStoneSets,
    mysticalPieceSets,
    potential,
    training,
    codex,
    spirit,
    cosmicHarmony,
    dragonArtifactHoles,
    magicOrb,
    relics,
    skills,
    transferenceEquipment,
    puzzles,
    lastSale,
    summaryUnavailable,
  };
}

