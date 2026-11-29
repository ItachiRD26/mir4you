import type { ListCandidate, Match, ResourceMatch, WatcherConfig } from "@/lib/types";
import { fetchAccountResources, fetchCharacterSummary, inspectInventory, isNftStillListed } from "@/lib/scraper";
import { getWemixUsdRate } from "@/lib/priceRate";
import { recordCandidateCheck, wasRecentlyRejected } from "@/lib/engine/candidateCache";
import { scanListCandidates } from "@/lib/engine/catalogScan";

// Busqueda interactiva (un click del usuario, gateada por el paywall) -- no es el loop
// de fondo de antes, asi que no necesita "seen" persistido: cada busqueda revisa desde
// cero. El cap de abajo existe para categorias con itemFilters ya acotados por el
// servidor (Mineros/Legendarios/Bosses, ver sus rutas) donde el pool resultante suele ser
// chico de por si -- la Busqueda General de verdad (filtros libres, pool potencialmente
// de cientos) usa el modelo de "trabajo" en tandas de abajo en vez de este, justamente
// para poder revisar TODOS los candidatos sin pegar contra el limite de duracion de una
// sola request (ver app/api/search/general/jobs/).
const MAX_CANDIDATES_PER_SEARCH = 15;
const DETAIL_PAUSE_MS = 400;

export interface GeneralSearchResult {
  candidatesFound: number;
  checked: number;
  matches: Match[];
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Primer paso del modelo de "trabajo": escanea TODO el pool que matchea precio/nivel/
// poder/clase/servidor (nft/lists, barato) y lo ordena por Power Score -- no revisa
// detalle de ninguna cuenta todavia. El llamador decide cuantas y en que tandas revisar.
//
// Pedido explicito del dueño, nov 2026 ("eso hay que conectarlo", sobre el barrido
// recurrente de lib/engine/catalogScan.ts que corria cada 10 min pero nadie leia su
// resultado): primero intenta servir el pool desde el cache de Firestore que ese barrido
// ya mantiene fresco -- evita depender de la API en vivo de MIR4 (lenta e inestable, ver
// toda la flakiness documentada en lib/scraper.ts) en el camino caliente de una busqueda.
// Si el cache todavia no completo ninguna vuelta entera (deploy nuevo, cron recien
// arrancando), readCachedListings devuelve trustworthy=false y se cae al fetch en vivo de
// siempre -- nunca se sirve un pool a medio escanear en silencio.
export async function scanGeneralCandidates(
  config: WatcherConfig,
): Promise<{ candidates: ListCandidate[]; rate: number }> {
  const rate = await getWemixUsdRate(config.wemixFallbackUsd);
  const priceMinWemix = config.minPriceUsd / rate;
  const priceMaxWemix = config.maxPriceUsd / rate;
  const candidates = await scanListCandidates(config, priceMinWemix, priceMaxWemix);

  candidates.sort((a, b) => b.powerScore - a.powerScore);
  return { candidates, rate };
}

// Revisa UNA cuenta en detalle contra los filtros -- la pieza que se repite tanto en el
// modo acotado (runGeneralSearch) como en cada tanda del modelo de trabajo.
export async function checkGeneralCandidate(
  config: WatcherConfig,
  candidate: ListCandidate,
  rate: number,
): Promise<Match | null> {
  try {
    // Si esta misma cuenta ya se reviso contra este set de filtros de objetos/slots/
    // recurso y no paso hace poco, nos ahorramos el fetch de inventario entero -- esto es
    // lo que hace que repetir una busqueda retocando solo el precio no vuelva a pagar el
    // costo de revisar cuentas que de por si ya sabemos que no matchean.
    if (await wasRecentlyRejected(candidate.transportID, config)) return null;

    const inspection = await inspectInventory(candidate.transportID, config);
    // Un solo fetch de /nft/character/assets sirve para TODOS los recursos elegidos (ya
    // trae el dict completo) -- revisar 2 o 5 recursos a la vez no cuesta mas que revisar
    // 1, por eso el multi-select no tiene costo extra de requests.
    let resourceMatches: ResourceMatch[] = [];
    const passesResource = async () => {
      if (config.resourceFilters.length === 0) return true;
      const resources = await fetchAccountResources(candidate.transportID);
      resourceMatches = config.resourceFilters.map((f) => ({ tipo: f.type, cantidad: resources[f.type] ?? 0 }));
      return config.resourceFilters.every((f) => (resources[f.type] ?? 0) >= f.min);
    };

    const passesItems = config.itemFilters.length === 0 || inspection.items.length > 0;
    const passesSlots = inspection.slotsUsed >= config.minSlotsUsed;
    const passesGate = passesItems && passesSlots && (await passesResource());
    await recordCandidateCheck(candidate.transportID, config, passesGate);
    if (!passesGate) return null;

    const stillListed = await isNftStillListed(candidate.nftID);
    if (!stillListed) return null;

    const { gear, servidor } = await fetchCharacterSummary(candidate.id);
    const passesRegion = config.regions.length === 0 || config.regions.some((r) => servidor.startsWith(r));
    if (!passesRegion) return null;

    return {
      id: candidate.id,
      url: candidate.url,
      nivel: candidate.level,
      clase: candidate.classId,
      poder: candidate.powerScore,
      servidor,
      precio_usd: Math.round(candidate.priceWemix * rate * 100) / 100,
      cantidad_cajas: inspection.count,
      slots_usados: inspection.slotsUsed,
      fecha_encontrado: new Date().toISOString(),
      objetos: inspection.items,
      equipo: gear,
      ...(config.resourceFilters.length > 0 ? { recurso: resourceMatches } : {}),
    };
  } catch (err) {
    console.error(`Error checking transportID ${candidate.transportID}:`, err);
    return null;
  }
}

// Modo acotado de toda la vida -- lo siguen usando Mineros/Legendarios/Bosses, que ya
// vienen con itemFilters fijados por el servidor y un pool tipicamente chico.
export async function runGeneralSearch(config: WatcherConfig): Promise<GeneralSearchResult> {
  const { candidates, rate } = await scanGeneralCandidates(config);
  const toCheck = candidates.slice(0, MAX_CANDIDATES_PER_SEARCH);

  const matches: Match[] = [];
  for (const candidate of toCheck) {
    const match = await checkGeneralCandidate(config, candidate, rate);
    if (match) matches.push(match);
    await sleep(DETAIL_PAUSE_MS);
  }

  return { candidatesFound: candidates.length, checked: toCheck.length, matches };
}
