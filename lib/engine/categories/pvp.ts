import type { CombatStats, GearPiece, PotentialInfo, WatcherConfig } from "@/lib/types";
import {
  fetchCharacterAdvancedStats,
  fetchCharacterCodex,
  fetchCharacterPotential,
  fetchCharacterSummary,
  isNftStillListed,
  sumCodexCompleted,
} from "@/lib/scraper";
import { getWemixUsdRate } from "@/lib/priceRate";
import { findAdvancedStatDef } from "@/lib/pvpStats";
import { getCachedOrFetch } from "@/lib/engine/detailCache";
import { scanListCandidates } from "@/lib/engine/catalogScan";

export interface AdvancedStatFilter {
  key: string;
  min: number;
}

export interface PvpCriteria {
  levelMin: number;
  levelMax: number;
  classId: number;
  region: string;
  minPriceUsd: number;
  maxPriceUsd: number;
  minPowerScore: number;
  // Los 6 stats de combate vienen gratis en cada listado de nft/lists (sin costo extra
  // de request) -- por eso se puede prefiltrar de entrada, antes de gastar el presupuesto
  // de detalle en potential/codex. Solo minimo (sin "max"): el usuario pidio
  // explicitamente no tener que pensar en un tope para stats de poder/combate.
  minHp: number;
  minMp: number;
  minPhysAtk: number;
  minSpellAtk: number;
  minPhysDef: number;
  minSpellDef: number;
  minPvpPotential: number;
  minCodex: number;
  // Los otros ~26 stats de combate (Precision/Evasion/Crit/amplificadores de daño/
  // resistencias a control/etc) que SOLO estan en nft/character/stats, un request aparte
  // por cuenta -- por eso son opt-in via este array en vez de campos fijos como los 6 de
  // arriba, y solo se piden cuando el usuario realmente eligio alguno.
  advancedStatFilters: AdvancedStatFilter[];
  wemixFallbackUsd: number;
}

export interface PvpMatch {
  id: string;
  url: string;
  nivel: number;
  clase: number;
  servidor: string;
  precio_usd: number;
  poder: number;
  stats: CombatStats;
  potential: PotentialInfo;
  codexTotal: number;
  advancedStats: Record<string, number>;
  equipo: GearPiece[];
}

export interface PvpSearchResult {
  candidatesFound: number;
  checked: number;
  matches: PvpMatch[];
}

// Primero filtra por ataque usando el stat[] que YA viene gratis en nft/lists (sin
// llamada extra), y solo despues de eso gasta el request caro de "potential" -- asi el
// cap de candidatos revisados en detalle rinde mas que si se pidiera potential a ciegas.
const MAX_DETAIL_CHECKS = 10;
const DETAIL_PAUSE_MS = 400;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function passesStatBounds(stats: CombatStats, c: PvpCriteria): boolean {
  if (stats.hp < c.minHp) return false;
  if (stats.mp < c.minMp) return false;
  if (stats.physAtk < c.minPhysAtk) return false;
  if (stats.spellAtk < c.minSpellAtk) return false;
  if (stats.physDef < c.minPhysDef) return false;
  if (stats.spellDef < c.minSpellDef) return false;
  return true;
}

export async function runPvpSearch(criteria: PvpCriteria): Promise<PvpSearchResult> {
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
    resourceEnabled: false,
    resourceType: "speedups",
    resourceMin: 0,
    cycleMinutes: 0,
    maxDetailPerCycle: 0,
    detailPauseMs: 0,
    wemixFallbackUsd: criteria.wemixFallbackUsd,
  };

  const candidates = await scanListCandidates(scanConfig, priceMinWemix, priceMaxWemix);

  // scanSaleList devuelve en orden "mas reciente publicado" (asi ordena nft/lists), no
  // por que tan buena es la cuenta -- sin esto, de un pool grande (ej. 247 candidatos)
  // los 10 que entran al presupuesto de detalle serian simplemente los ultimos listados,
  // no los mas fuertes. Se ordena por Power Score antes de recortar para que, dentro de
  // lo que ya paso el filtro de precio/nivel/stats, siempre se revisen primero las
  // cuentas con mas poder.
  const byStats = candidates
    .filter((c) => passesStatBounds(c.stats, criteria))
    .sort((a, b) => b.powerScore - a.powerScore);
  const toCheck = byStats.slice(0, MAX_DETAIL_CHECKS);

  const matches: PvpMatch[] = [];

  for (const candidate of toCheck) {
    try {
      // Read-through: estos 3 endpoints dependen solo del transportID (no de los filtros
      // de esta busqueda puntual), asi que se cachean en nft_cache -- si otra busqueda
      // PvP, Mineros, o Analizar ya pidio "potential"/"stats" de esta misma cuenta hace
      // menos de unas horas, esto evita volver a pedirlo en vivo (ver lib/engine/detailCache.ts).
      const [potential, codexCategories, advancedStatsRaw] = await Promise.all([
        getCachedOrFetch(candidate.transportID, "potential", () => fetchCharacterPotential(candidate.transportID)),
        getCachedOrFetch(candidate.transportID, "codex", () => fetchCharacterCodex(candidate.transportID)),
        criteria.advancedStatFilters.length > 0
          ? getCachedOrFetch(candidate.transportID, "stats", () => fetchCharacterAdvancedStats(candidate.transportID))
          : Promise.resolve<Record<string, number>>({}),
      ]);
      const codexTotal = sumCodexCompleted(codexCategories);

      const advancedStats: Record<string, number> = {};
      let passesAdvanced = true;
      for (const filter of criteria.advancedStatFilters) {
        const def = findAdvancedStatDef(filter.key);
        if (!def) continue;
        const value = advancedStatsRaw[def.apiName] ?? 0;
        advancedStats[filter.key] = value;
        if (value < filter.min) passesAdvanced = false;
      }

      if (potential.pvp < criteria.minPvpPotential || codexTotal < criteria.minCodex || !passesAdvanced) {
        await sleep(DETAIL_PAUSE_MS);
        continue;
      }

      // isNftStillListed NO se cachea -- es justo el dato mas sensible a frescura de toda
      // la cuenta (si sigue publicada ahora mismo), cachearlo por horas podria mostrarle a
      // un usuario una cuenta como disponible cuando ya se vendio.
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
            stats: candidate.stats,
            potential,
            codexTotal,
            advancedStats,
            equipo: gear,
          });
        }
      }
    } catch (err) {
      console.error(`Error checking PvP candidate transportID ${candidate.transportID}:`, err);
    }
    await sleep(DETAIL_PAUSE_MS);
  }

  return { candidatesFound: candidates.length, checked: toCheck.length, matches };
}
