import type { GearPiece, MatchItem, WatcherConfig } from "@/lib/types";
import { fetchCharacterAdvancedStats, fetchCharacterSummary, inspectInventory, isNftStillListed } from "@/lib/scraper";
import { getWemixUsdRate } from "@/lib/priceRate";
import { findCraftStatDef } from "@/lib/craftStats";
import { getCachedOrFetch } from "@/lib/engine/detailCache";
import { scanListCandidates } from "@/lib/engine/catalogScan";

export interface CraftStatFilter {
  key: string;
  min: number;
}

export interface LegendariosCriteria {
  levelMin: number;
  levelMax: number;
  classId: number;
  region: string;
  minPriceUsd: number;
  maxPriceUsd: number;
  minPowerScore: number;
  // Cantidad minima de material de crafteo Legendario (grado "5") en el inventario --
  // es el filtro que esta categoria ya usaba antes de esto, se mantiene igual.
  materialMinQuantity: number;
  onlyTradeableMaterials: boolean;
  // Opt-in, igual que advancedStatFilters en pvp.ts: solo se pide nft/character/stats
  // (un request aparte por cuenta) si el usuario realmente elige alguno de estos.
  craftStatFilters: CraftStatFilter[];
  wemixFallbackUsd: number;
}

export interface LegendariosMatch {
  id: string;
  url: string;
  nivel: number;
  clase: number;
  servidor: string;
  precio_usd: number;
  poder: number;
  craftStats: Record<string, number>;
  materiales: MatchItem[];
  equipo: GearPiece[];
}

export interface LegendariosSearchResult {
  candidatesFound: number;
  checked: number;
  matches: LegendariosMatch[];
}

// Mismo cap/pausa que pvp.ts -- top-N por Power Score dentro de lo que ya paso el filtro
// barato (precio/nivel/clase/servidor desde nft/lists), despues se gasta el presupuesto de
// requests de detalle (inventario + opcionalmente stats) en esos.
const MAX_DETAIL_CHECKS = 10;
const DETAIL_PAUSE_MS = 400;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function runLegendariosSearch(criteria: LegendariosCriteria): Promise<LegendariosSearchResult> {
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
    itemFilters: [
      {
        presetId: "craftable-materials",
        customSearchTerm: "",
        minQuantity: criteria.materialMinQuantity,
        onlyTradeable: criteria.onlyTradeableMaterials,
        required: false,
        targetGrades: ["5"],
        targetTiers: [],
      },
      {
        presetId: "dragon-crafting-materials",
        customSearchTerm: "",
        minQuantity: criteria.materialMinQuantity,
        onlyTradeable: criteria.onlyTradeableMaterials,
        required: false,
        targetGrades: ["5"],
        targetTiers: [],
      },
    ],
    resourceEnabled: false,
    resourceType: "speedups",
    resourceMin: 0,
    cycleMinutes: 0,
    maxDetailPerCycle: 0,
    detailPauseMs: 0,
    wemixFallbackUsd: criteria.wemixFallbackUsd,
  };

  const candidates = await scanListCandidates(scanConfig, priceMinWemix, priceMaxWemix);
  const toCheck = candidates.sort((a, b) => b.powerScore - a.powerScore).slice(0, MAX_DETAIL_CHECKS);

  const matches: LegendariosMatch[] = [];

  for (const candidate of toCheck) {
    try {
      // inspectInventory NO se cachea: su resultado depende de scanConfig.itemFilters
      // (que materiales/rareza se esta buscando), no solo del transportID -- ver el mismo
      // criterio documentado en mineros.ts.
      const inspection = await inspectInventory(candidate.transportID, scanConfig);
      if (inspection.items.length === 0) {
        await sleep(DETAIL_PAUSE_MS);
        continue;
      }

      // "stats" depende solo del transportID -- mismo dataType cacheado que usan
      // pvp.ts/mineros.ts para el mismo endpoint (nft/character/stats), se comparte.
      const craftStatsRaw =
        criteria.craftStatFilters.length > 0
          ? await getCachedOrFetch(candidate.transportID, "stats", () => fetchCharacterAdvancedStats(candidate.transportID))
          : {};
      const craftStats: Record<string, number> = {};
      let passesCraftStats = true;
      for (const filter of criteria.craftStatFilters) {
        const def = findCraftStatDef(filter.key);
        if (!def) continue;
        const value = craftStatsRaw[def.apiName] ?? 0;
        craftStats[filter.key] = value;
        if (value < filter.min) passesCraftStats = false;
      }
      if (!passesCraftStats) {
        await sleep(DETAIL_PAUSE_MS);
        continue;
      }

      // isNftStillListed NO se cachea -- ver razon en pvp.ts.
      const stillListed = await isNftStillListed(candidate.nftID);
      if (stillListed) {
        const { gear, servidor } = await getCachedOrFetch(candidate.transportID, "summary", () =>
          fetchCharacterSummary(candidate.id),
        );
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
            craftStats,
            materiales: inspection.items,
            equipo: gear,
          });
        }
      }
    } catch (err) {
      console.error(`Error checking Legendarios candidate transportID ${candidate.transportID}:`, err);
    }
    await sleep(DETAIL_PAUSE_MS);
  }

  return { candidatesFound: candidates.length, checked: toCheck.length, matches };
}
