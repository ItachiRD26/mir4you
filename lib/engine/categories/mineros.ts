import type { CombatStats, GearPiece, MatchItem, PotentialInfo, WatcherConfig } from "@/lib/types";
import {
  fetchAccountResources,
  fetchCharacterAdvancedStats,
  fetchCharacterBuilding,
  fetchCharacterPotential,
  fetchCharacterSummary,
  inspectInventory,
  isNftStillListed,
} from "@/lib/scraper";
import { getWemixUsdRate } from "@/lib/priceRate";
import { findFarmingStatDef } from "@/lib/farmingStats";
import { findBuildingDef } from "@/lib/buildingLevels";
import { getCachedOrFetch } from "@/lib/engine/detailCache";
import { scanListCandidates } from "@/lib/engine/catalogScan";

export interface FarmingStatFilter {
  key: string;
  min: number;
}

export interface BuildingFilter {
  key: string;
  min: number;
}

export interface MinerosCriteria {
  levelMin: number;
  levelMax: number;
  classId: number;
  region: string;
  minPriceUsd: number;
  maxPriceUsd: number;
  minPowerScore: number;
  // Cuanto invirtio el dueño en el arbol de Caza ("hunting") del sistema Potential -- el
  // mas relacionado con farmeo/mineria de los 3 arboles que confirma nft/character/potential.
  minHuntingPotential: number;
  // Stats de economia/farmeo (Hunting Copper Gain Boost, Mining Boost, etc, ver
  // lib/farmingStats.ts) -- SOLO estan en nft/character/stats, un request aparte por
  // cuenta, por eso son opt-in via este array en vez de campos fijos.
  farmingStatFilters: FarmingStatFilter[];
  // Nivel minimo exigido en edificios de Conquista puntuales (Mina, Torre de Conquista,
  // etc -- ver lib/buildingLevels.ts). A diferencia de farmingStatFilters, el nivel de los
  // edificios SIEMPRE se pide (es la señal numero uno que el dueño pidio para esta
  // categoria, nft/character/building es un request chico y barato) -- este array solo
  // decide si ademas se usa para FILTRAR resultados, no si se pide o no.
  buildingFilters: BuildingFilter[];
  // Cuanto Tesoro de Espiritu tiene la cuenta, y de que grado -- pedido explicito del
  // dueño (nov 2026): "en los mineros... lo que si necesitan es saber cuantos tesoros de
  // espiritu... tiene la cuenta y de que grado" (reemplaza la vieja exigencia fija de
  // materiales de crafteo Steel/Platinum/Old Silver, que el dueño pidio sacar: "no
  // necesitan materiales"). 0 = no exigir nada. spiritTreasureGrade vacio = cualquier
  // grado.
  spiritTreasureMinQuantity: number;
  spiritTreasureGrade: string;
  wemixFallbackUsd: number;
}

export interface MinerosMatch {
  id: string;
  url: string;
  nivel: number;
  clase: number;
  servidor: string;
  precio_usd: number;
  poder: number;
  stats: CombatStats;
  potential: PotentialInfo;
  farmingStats: Record<string, number>;
  // Nivel de cada edificio de Conquista (Mina, Forja, Torre de Conquista, Santuario de
  // Hydra, etc) -- ver lib/buildingLevels.ts. Siempre presente, igual que `recursos`.
  buildingLevels: Record<string, number>;
  tesoroEspiritu: MatchItem[];
  // Stockpile de la cuenta (Copper, Energy, Darksteel, Speed-ups, Dragon Jade, Ancient
  // Coins, Dragonsteel) via fetchAccountResources -- la señal mas directa de valor de
  // farmeo que hay, asi que se incluye siempre en el match (no es opt-in).
  recursos: Record<string, number>;
  equipo: GearPiece[];
}

export interface MinerosSearchResult {
  candidatesFound: number;
  checked: number;
  matches: MinerosMatch[];
}

const MAX_DETAIL_CHECKS = 10;
const DETAIL_PAUSE_MS = 400;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function runMinerosSearch(criteria: MinerosCriteria): Promise<MinerosSearchResult> {
  const rate = await getWemixUsdRate(criteria.wemixFallbackUsd);
  const priceMinWemix = criteria.minPriceUsd / rate;
  const priceMaxWemix = criteria.maxPriceUsd / rate;

  const scanConfig: WatcherConfig = {
    levelMin: criteria.levelMin,
    levelMax: criteria.levelMax,
    classIds: criteria.classId ? [criteria.classId] : [],
    regions: criteria.region ? [criteria.region] : [],
    minPriceUsd: criteria.minPriceUsd,
    maxPriceUsd: criteria.maxPriceUsd,
    minPowerScore: criteria.minPowerScore,
    minSlotsUsed: 0,
    itemFilters: [],
    resourceFilters: [],
    cycleMinutes: 0,
    maxDetailPerCycle: 0,
    detailPauseMs: 0,
    wemixFallbackUsd: criteria.wemixFallbackUsd,
  };

  const candidates = await scanListCandidates(scanConfig, priceMinWemix, priceMaxWemix);

  // A diferencia de PvP, para Mineros el Power Score NO es un buen proxy de "cuanta
  // plata farmea" la cuenta (evidencia floja pero es la mejor que hay: el rendimiento
  // de farmeo esta gobernado principalmente por acceso a mapa/stage -- nivel + poder
  // combinados -- y por los stats de ganancia explicitos como Darksteel/Copper/Energy
  // Gain Boost y Mining/Gathering Boost, que estan bastante desacoplados del poder de
  // combate). Esos stats de ganancia solo se conocen DESPUES de gastar el request de
  // detalle (son opt-in, ver farmingStatFilters), asi que no se puede ordenar por ellos
  // antes de recortar al cupo de MAX_DETAIL_CHECKS sin gastar ese request en todo el
  // pool. Como aproximacion v1: se ordena por nivel (gate de acceso a zonas) y se usa
  // Power Score solo como desempate, en vez de Power Score como criterio principal.
  const byStats = candidates.sort((a, b) => b.level - a.level || b.powerScore - a.powerScore);
  const toCheck = byStats.slice(0, MAX_DETAIL_CHECKS);

  // Config aparte solo para inspectInventory -- pide el preset fijo "spirit-treasure"
  // (ver lib/presets.ts), reemplaza la vieja exigencia de materiales de crafteo que el
  // dueño pidio sacar ("no necesitan materiales... lo que si necesitan es saber cuantos
  // tesoros de espiritu tiene la cuenta y de que grado").
  const inventoryConfig: WatcherConfig = {
    ...scanConfig,
    itemFilters:
      criteria.spiritTreasureMinQuantity > 0
        ? [
            {
              presetId: "spirit-treasure",
              customSearchTerm: "",
              minQuantity: criteria.spiritTreasureMinQuantity,
              onlyTradeable: false,
              required: true,
              targetGrades: criteria.spiritTreasureGrade ? [criteria.spiritTreasureGrade] : [],
              targetTiers: [],
            },
          ]
        : [],
  };

  const matches: MinerosMatch[] = [];

  for (const candidate of toCheck) {
    try {
      const needsFarmingStats = criteria.farmingStatFilters.length > 0;
      const needsSpiritTreasureCheck = criteria.spiritTreasureMinQuantity > 0;

      // potential/stats/building dependen solo del transportID -- se cachean (misma
      // dataType "stats" que usa pvp.ts/legendarios.ts para el mismo endpoint, asi que el
      // cache se comparte entre categorias para la misma cuenta). inspectInventory NO se
      // cachea aca: su resultado depende de inventoryConfig (que items/rareza/cantidad se
      // esta buscando), no solo del transportID -- cachearlo por transportID serviria mal
      // a una busqueda con otros filtros que reusara por error el match de esta, asi que
      // se deja pegandole en vivo cada vez (ver lib/engine/detailCache.ts para el criterio).
      const [potential, farmingStatsRaw, inventory, buildingLevels] = await Promise.all([
        getCachedOrFetch(candidate.transportID, "potential", () => fetchCharacterPotential(candidate.transportID)),
        needsFarmingStats
          ? getCachedOrFetch(candidate.transportID, "stats", () => fetchCharacterAdvancedStats(candidate.transportID))
          : Promise.resolve<Record<string, number>>({}),
        needsSpiritTreasureCheck
          ? inspectInventory(candidate.transportID, inventoryConfig)
          : Promise.resolve({ count: 0, items: [] as MatchItem[], slotsUsed: 0 }),
        getCachedOrFetch(candidate.transportID, "building", () => fetchCharacterBuilding(candidate.transportID)),
      ]);

      const farmingStats: Record<string, number> = {};
      let passesFarming = true;
      for (const filter of criteria.farmingStatFilters) {
        const def = findFarmingStatDef(filter.key);
        if (!def) continue;
        const value = farmingStatsRaw[def.apiName] ?? 0;
        farmingStats[filter.key] = value;
        if (value < filter.min) passesFarming = false;
      }

      let passesBuildings = true;
      for (const filter of criteria.buildingFilters) {
        const def = findBuildingDef(filter.key);
        if (!def) continue;
        if ((buildingLevels[filter.key] ?? 0) < filter.min) passesBuildings = false;
      }

      const passesSpiritTreasure = !needsSpiritTreasureCheck || inventory.items.length > 0;

      if (
        potential.hunting < criteria.minHuntingPotential ||
        !passesFarming ||
        !passesSpiritTreasure ||
        !passesBuildings
      ) {
        await sleep(DETAIL_PAUSE_MS);
        continue;
      }

      // isNftStillListed NO se cachea -- ver razon en pvp.ts (dato demasiado sensible a
      // frescura como para servir una version de hace horas).
      const stillListed = await isNftStillListed(candidate.nftID);
      if (stillListed) {
        const [{ gear, servidor }, recursos] = await Promise.all([
          getCachedOrFetch(candidate.transportID, "summary", () => fetchCharacterSummary(candidate.id)),
          getCachedOrFetch(candidate.transportID, "resources", () => fetchAccountResources(candidate.transportID)),
        ]);
        const passesRegion = !criteria.region || servidor.startsWith(criteria.region);
        if (passesRegion) {
          matches.push({
            id: candidate.id,
            url: candidate.url,
            nivel: candidate.level,
            clase: candidate.classId,
            servidor,
            precio_usd: Math.round(candidate.priceWemix * rate * 100) / 100,
            poder: candidate.powerScore,
            stats: candidate.stats,
            potential,
            farmingStats,
            buildingLevels,
            tesoroEspiritu: inventory.items,
            recursos,
            equipo: gear,
          });
        }
      }
    } catch (err) {
      console.error(`Error checking Mineros candidate transportID ${candidate.transportID}:`, err);
    }
    await sleep(DETAIL_PAUSE_MS);
  }

  return { candidatesFound: candidates.length, checked: toCheck.length, matches };
}
