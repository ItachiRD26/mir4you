import { FieldValue } from "firebase-admin/firestore";
import { jobStateCol, nftCacheCol, siteStatsCol, type NftCacheDoc } from "@/lib/firebase/collections";
import { scanSaleList } from "@/lib/scraper";
import type { ListCandidate, WatcherConfig } from "@/lib/types";

const JOB_NAME = "catalog-scan";

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Mismo orden de magnitud que DETAIL_PAUSE_MS en lib/engine/categories/*.ts -- nft/lists
// es mas barato que los endpoints de detalle (una sola llamada trae una pagina entera de
// cuentas), pero igual se deja una pausa entre cada chunk para no mandarle a la API de
// MIR4 requests mas seguido que el resto de la app.
const CHUNK_PAUSE_MS = 400;

// Un solo tick de Vercel Cron (maxDuration=120 en app/api/cron/catalog-scan/route.ts, ver
// ese archivo) no puede garantizar terminar el catalogo entero de una sola pasada -- se
// deja margen real antes del limite de duracion para que SIEMPRE alcance a persistir
// job_state con el cursor actualizado al final, pase lo que pase con cuantos chunks se
// llegaron a procesar. Subido al doble (45s -> 90s) dic 2026 junto con maxDuration, al
// confirmar Vercel Pro -- mismo margen proporcional de antes (15s de aire bajo el tope).
const DEFAULT_BUDGET_MS = 90_000;

// scanSaleList (lib/scraper.ts) trae TODO lo publicado que matchea classId+nivel+precio,
// pero tiene un tope de seguridad de 20 paginas por llamada -- en un catalogo real de
// miles de cuentas, una sola llamada con classId=0 ("Todas")/nivel 1-200 se quedaria corta
// mucho antes de llegar al final, en silencio. Partiendo el barrido en chunks chicos (una
// clase real 1-7, nunca 0, x un bucket de 50 niveles) cada chunk individual tiene muchas
// menos paginas que recorrer, asi ese tope casi nunca se pisa de verdad. Si en el futuro
// un chunk puntual SI se queda corto (una clase/nivel con volumen inusualmente alto).
// el proximo chunking a agregar seria por precio tambien -- no hecho ahora por falta de
// visibilidad real del volumen de xdraco, ver reporte.
const LEVEL_BUCKETS: Array<[number, number]> = [
  [1, 50],
  [51, 100],
  [101, 150],
  [151, 200],
];
const CLASS_IDS = [1, 2, 3, 4, 5, 6, 7];

// "Todo el rango de precio" expresado en WEMIX (scanSaleList/buildListUrl reciben el
// precio ya en WEMIX, no en USD -- ver como lo convierten antes de llamarlo
// lib/engine/categories/pvp.ts y compañia). 999999 WEMIX es muchisimo mas que cualquier
// precio real visto en xdraco hasta ahora, asi que cubre "sin tope" en la practica sin
// tener que inventar un sentinel especial en buildListUrl.
const PRICE_MIN_WEMIX = 0;
const PRICE_MAX_WEMIX = 999_999;

interface CatalogChunk {
  classId: number;
  levelMin: number;
  levelMax: number;
}

function buildChunks(): CatalogChunk[] {
  const chunks: CatalogChunk[] = [];
  for (const classId of CLASS_IDS) {
    for (const [levelMin, levelMax] of LEVEL_BUCKETS) {
      chunks.push({ classId, levelMin, levelMax });
    }
  }
  return chunks;
}

const CHUNKS = buildChunks();

export interface CatalogScanSummary {
  found: number;
  written: number;
  errors: number;
  chunksProcessed: number;
  totalChunks: number;
  pruned: number;
  cursor: number;
  cycleId: number;
  completedFullCycle: boolean;
}

// Hasta esta cantidad de docs "listing" viejos se borran por corrida en la que se termina
// de dar una vuelta entera al catalogo -- si hay acumulado mas que esto (backlog grande de
// delisteadas), se va limpiando de a tandas en las vueltas siguientes en vez de intentar
// borrar todo de una sola vez.
const MAX_PRUNE_PER_RUN = 500;

// Un listado se considera "posiblemente delisteado" si no se lo vio ni en la vuelta
// completa actual ni en la anterior (margen de una vuelta entera para no borrar por culpa
// de un chunk puntual que fallo transitoriamente esta vez pero va a reintentar la vuelta
// que viene). Requiere un indice compuesto en Firestore (dataType ASC, lastSeenInCycle
// ASC) -- si todavia no existe, la query tira y esto se trata como "no se pudo limpiar
// esta vez" (ver catch abajo), no como error fatal del scan.
async function pruneStaleListings(cycleId: number): Promise<number> {
  try {
    const staleBefore = cycleId - 1;
    if (staleBefore < 1) return 0;
    const snap = await nftCacheCol
      .where("dataType", "==", "listing")
      .where("lastSeenInCycle", "<", staleBefore)
      .limit(MAX_PRUNE_PER_RUN)
      .get();
    if (snap.empty) return 0;
    const batch = nftCacheCol.firestore.batch();
    for (const doc of snap.docs) batch.delete(doc.ref);
    await batch.commit();
    return snap.size;
  } catch (err) {
    console.error("catalogScan: no se pudo podar listados viejos (seguramente falta el indice compuesto en Firestore):", err);
    return 0;
  }
}

// Escribe un doc nft_cache/{transportID}_listing por cada candidato encontrado en este
// chunk. Un batch de Firestore soporta hasta 500 operaciones -- se parte en tandas mas
// chicas para dejar margen.
const BATCH_SIZE = 450;

async function writeListingBatch(candidates: ListCandidate[], cycleId: number): Promise<number> {
  if (candidates.length === 0) return 0;
  let written = 0;
  for (let i = 0; i < candidates.length; i += BATCH_SIZE) {
    const slice = candidates.slice(i, i + BATCH_SIZE);
    try {
      const batch = nftCacheCol.firestore.batch();
      for (const candidate of slice) {
        const id = `${candidate.transportID}_listing`;
        batch.set(nftCacheCol.doc(id), {
          transportID: candidate.transportID,
          dataType: "listing",
          payload: JSON.stringify(candidate),
          fetchedAt: FieldValue.serverTimestamp(),
          lastSeenInCycle: cycleId,
        });
      }
      await batch.commit();
      written += slice.length;
    } catch (err) {
      console.error("catalogScan: error escribiendo tanda de listados:", err);
    }
  }
  return written;
}

function buildChunkConfig(chunk: CatalogChunk): WatcherConfig {
  return {
    levelMin: chunk.levelMin,
    levelMax: chunk.levelMax,
    classIds: [chunk.classId],
    regions: [],
    minPriceUsd: 0,
    maxPriceUsd: 0,
    minPowerScore: 0,
    minSlotsUsed: 0,
    itemFilters: [],
    resourceFilters: [],
    cycleMinutes: 0,
    maxDetailPerCycle: 0,
    detailPauseMs: 0,
    wemixFallbackUsd: 0.26,
  };
}

interface CatalogScanJobStateRaw {
  cursor?: number;
  cycleId?: number;
}

// Barre TODO el catalogo publicado en xdraco (las 28 combinaciones clase x bucket de
// nivel) de a chunks, resumible entre invocaciones via job_state/catalog-scan: cada tick
// retoma desde el chunk donde se quedo el anterior (cursor), no desde cero, y nunca
// intenta terminar el catalogo entero en una sola invocacion -- corta en cuanto se agota
// `budgetMs` (pensado para dejar margen bajo el maxDuration del route/script que llama a
// esto) y guarda el progreso de cada chunk a medida que lo procesa, no solo al final, para
// no perder toda la tanda si el proceso se corta a la fuerza a mitad de camino.
export async function scanFullCatalog(budgetMs: number = DEFAULT_BUDGET_MS): Promise<CatalogScanSummary> {
  const startedAt = Date.now();

  let cursor = 0;
  let cycleId = 1;
  try {
    const stateSnap = await jobStateCol.doc(JOB_NAME).get();
    if (stateSnap.exists) {
      const prev = stateSnap.data() as CatalogScanJobStateRaw;
      if (typeof prev.cursor === "number") cursor = prev.cursor;
      if (typeof prev.cycleId === "number") cycleId = prev.cycleId;
    }
  } catch (err) {
    console.error("catalogScan: no se pudo leer job_state previo, se arranca desde el cursor 0:", err);
  }

  let found = 0;
  let written = 0;
  let errors = 0;
  let chunksProcessed = 0;
  let pruned = 0;
  let completedFullCycle = false;

  while (chunksProcessed < CHUNKS.length && Date.now() - startedAt < budgetMs) {
    const chunk = CHUNKS[cursor % CHUNKS.length];
    try {
      const candidates = await scanSaleList(buildChunkConfig(chunk), PRICE_MIN_WEMIX, PRICE_MAX_WEMIX);
      found += candidates.length;
      written += await writeListingBatch(candidates, cycleId);
    } catch (err) {
      errors++;
      console.error(
        `catalogScan: error escaneando chunk classId=${chunk.classId} nivel=${chunk.levelMin}-${chunk.levelMax}:`,
        err,
      );
    }

    cursor = (cursor + 1) % CHUNKS.length;
    chunksProcessed++;

    if (cursor === 0) {
      // Se completo una vuelta entera al catalogo -- se aprovecha para podar listados que
      // no se vieron ni en esta vuelta ni en la anterior, y se arranca la proxima vuelta
      // con un cycleId nuevo.
      pruned += await pruneStaleListings(cycleId);
      cycleId++;
      completedFullCycle = true;
    }

    // Progreso persistido chunk por chunk (no solo al final): si esta invocacion se corta
    // a la fuerza por el limite de duracion del servidor a mitad de un chunk largo, el
    // tick que viene retoma desde el chunk siguiente al ultimo que SI se termino, en vez
    // de perder toda la tanda.
    try {
      await jobStateCol.doc(JOB_NAME).set({
        cursor,
        cycleId,
        lastRunAt: FieldValue.serverTimestamp(),
        lastSummary: { found, written, errors, chunksProcessed, totalChunks: CHUNKS.length, pruned },
      });
    } catch (err) {
      console.error("catalogScan: error persistiendo job_state:", err);
    }

    if (chunksProcessed < CHUNKS.length) await sleep(CHUNK_PAUSE_MS);
  }

  // Numero real para site_stats/landing (ver SiteStatsDoc en lib/firebase/collections.ts)
  // -- count() es una agregacion barata (no lee los documentos completos), asi que hacerla
  // en cada tick del cron (cada 10 min) no pesa nada mas de lo que ya pesa este cron.
  try {
    const countSnap = await nftCacheCol.where("dataType", "==", "listing").count().get();
    await siteStatsCol.doc("landing").set({
      totalListings: countSnap.data().count,
      updatedAt: FieldValue.serverTimestamp(),
    });
  } catch (err) {
    console.error("catalogScan: no se pudo actualizar site_stats/landing:", err);
  }

  return { found, written, errors, chunksProcessed, totalChunks: CHUNKS.length, pruned, cursor, cycleId, completedFullCycle };
}

// Conecta el cache del barrido recurrente (de arriba) con la Busqueda General real (pedido
// explicito del dueño, nov 2026: "eso hay que conectarlo") -- hasta ahora scanFullCatalog
// escribia a Firestore pero nadie lo leia, cada busqueda seguia pegandole en vivo a la API
// de xdraco siempre. Lee TODOS los docs "listing" (nft/lists no deja filtrar por nada mas
// que precio/nivel/clase en el payload, asi que no hay forma de acotar la query de
// Firestore mas que por dataType) y los devuelve ya parseados -- el filtrado real por
// precio/nivel/poder/clase de la busqueda puntual se aplica despues, en filterCachedListings.
//
// "trustworthy" (si vale la pena confiar en el cache o conviene caer al live fetch de
// siempre) exige que ya se haya completado AL MENOS una vuelta entera al catalogo
// (cycleId > 1 en job_state) -- en un deploy nuevo o si el cron nunca corrio, el cache
// puede estar vacio o a mitad de camino (solo unos pocos de los 28 chunks escaneados), y
// usarlo tal cual devolveria resultados incompletos en silencio sin que nadie se entere.
export async function readCachedListings(): Promise<{ candidates: ListCandidate[]; trustworthy: boolean }> {
  let trustworthy = false;
  try {
    const stateSnap = await jobStateCol.doc(JOB_NAME).get();
    if (stateSnap.exists) {
      const cycleId = (stateSnap.data() as CatalogScanJobStateRaw).cycleId;
      trustworthy = typeof cycleId === "number" && cycleId > 1;
    }
  } catch (err) {
    console.error("catalogScan: no se pudo leer job_state para decidir si el cache es confiable:", err);
  }
  if (!trustworthy) return { candidates: [], trustworthy: false };

  const candidates: ListCandidate[] = [];
  try {
    const snap = await nftCacheCol.where("dataType", "==", "listing").get();
    for (const doc of snap.docs) {
      try {
        const data = doc.data() as NftCacheDoc;
        candidates.push(JSON.parse(data.payload) as ListCandidate);
      } catch {
        // un doc puntual con payload corrupto no debe tirar abajo el resto del cache
      }
    }
  } catch (err) {
    console.error("catalogScan: error leyendo el cache de listados, se cae al fetch en vivo:", err);
    return { candidates: [], trustworthy: false };
  }
  return { candidates, trustworthy: true };
}

// Mismos filtros que scanSaleList aplica item por item contra la API en vivo (nivel/
// precio/poder/clase), pero sobre el pool ya traido del cache en vez de paginar en vivo.
export function filterCachedListings(
  candidates: ListCandidate[],
  config: WatcherConfig,
  priceMinWemix: number,
  priceMaxWemix: number,
): ListCandidate[] {
  const classSet = config.classIds.length > 0 ? new Set(config.classIds) : null;
  return candidates.filter(
    (item) =>
      item.level >= config.levelMin &&
      item.level <= config.levelMax &&
      item.priceWemix >= priceMinWemix &&
      item.priceWemix <= priceMaxWemix &&
      item.powerScore >= config.minPowerScore &&
      (!classSet || classSet.has(item.classId)),
  );
}

// Punto unico para las 4 categorias de busqueda (General/Mineros/Legendarios/PvP, todas
// llamaban a scanSaleList directo antes): cache primero, fetch en vivo solo si el cache
// todavia no es confiable. Pedido explicito del dueño, nov 2026 ("justo por ese tipo de
// errores que lo mejor es tener toda la informacion de xdraco ya descargada" -- en
// referencia a la flakiness/bloqueos de red contra la API en vivo documentados todo este
// dia de sesion): evita depender de esa API inestable en el camino caliente de CUALQUIER
// busqueda, no solo la General.
export async function scanListCandidates(
  config: WatcherConfig,
  priceMinWemix: number,
  priceMaxWemix: number,
): Promise<ListCandidate[]> {
  const cache = await readCachedListings();
  if (cache.trustworthy) {
    return filterCachedListings(cache.candidates, config, priceMinWemix, priceMaxWemix);
  }
  return scanSaleList(config, priceMinWemix, priceMaxWemix);
}
