import { FieldValue } from "firebase-admin/firestore";
import { readCachedListings } from "@/lib/engine/catalogScan";
import { jobStateCol, nftCacheCol, type NftCacheDoc } from "@/lib/firebase/collections";
import { backfillCharacterDetails } from "@/lib/scraper";
import type { ListCandidate } from "@/lib/types";

const JOB_NAME = "detail-backfill";
// Acelerado 1 dic 2026 (pedido del dueño: "6 horas para la vuelta completa es muy lento")
// -- el cuello de botella real NO era la pausa ni el presupuesto por corrida, era que el
// cron corria cada 10 min (ver vercel.json, ahora cada 5). Eso dobla la velocidad sin subir
// CUANTAS cuentas se procesan a la vez en un momento dado (sigue siendo una por una, nunca
// en paralelo entre si) -- no le pega mas fuerte a xdraco en ningun instante puntual, solo
// mas seguido a lo largo de la hora, asi que no deberia competir con las busquedas en vivo
// mas de lo que ya competia antes. Presupuesto y pausa tambien se ajustaron un poco (45s->
// 50s, 400ms->200ms) como ganancia extra chica, con margen de sobra bajo el maxDuration=60
// del route. Subido otra vez al doble (50s -> 100s) dic 2026 junto con maxDuration=120, al
// confirmar Vercel Pro (permite hasta 300s) -- mismo margen proporcional de antes.
const DEFAULT_BUDGET_MS = 100_000;
const ACCOUNT_PAUSE_MS = 200;

// Bug real encontrado 1 dic 2026 (varias horas sin avanzar del cursor 245): si UNA cuenta
// se cuelga pidiendole a xdraco (analyzeCharacter hace ~18 pedidos en paralelo, cualquiera
// puede tardar de mas), el chequeo de "se acabo el presupuesto" nunca llega a correr --
// esta espere a que esa cuenta termine sola, y si tarda mas que el maxDuration=60 real del
// route, Vercel mata la funcion a la fuerza ANTES de que el codigo llegue a persistir
// job_state. Sin este timeout por cuenta, una sola cuenta lenta podia trabar la corrida
// entera (y de paso, como el guardado de progreso estaba solo al final del loop -- ver
// abajo, tambien arreglado -- cada corte a la fuerza perdia TODO el avance de esa tanda).
const ACCOUNT_TIMEOUT_MS = 12_000;

// Backstop: aunque precio/poder/nivel no hayan cambiado (la "huella" de abajo), se vuelve
// a pedir el detalle completo igual despues de este tiempo -- por si algo cambio que esos
// 3 numeros no reflejan (ej. equipo nuevo con el mismo poder total).
const MAX_STALE_MS = 7 * 24 * 60 * 60 * 1000; // 7 dias

interface DetailMetaPayload {
  fingerprint: string;
  backfilledAt: number; // epoch ms -- mas simple de comparar que deserializar un Timestamp
}

function fingerprintOf(candidate: ListCandidate): string {
  return `${candidate.priceWemix}|${candidate.powerScore}|${candidate.level}`;
}

function detailMetaDocId(transportID: number): string {
  return `${transportID}_detail-meta`;
}

async function readDetailMeta(transportID: number): Promise<DetailMetaPayload | null> {
  try {
    const snap = await nftCacheCol.doc(detailMetaDocId(transportID)).get();
    if (!snap.exists) return null;
    return JSON.parse((snap.data() as NftCacheDoc).payload) as DetailMetaPayload;
  } catch {
    return null;
  }
}

async function writeDetailMeta(transportID: number, meta: DetailMetaPayload): Promise<void> {
  await nftCacheCol.doc(detailMetaDocId(transportID)).set({
    transportID,
    dataType: "detail-meta",
    payload: JSON.stringify(meta),
    fetchedAt: FieldValue.serverTimestamp(),
  });
}

function needsBackfill(candidate: ListCandidate, meta: DetailMetaPayload | null): boolean {
  if (!meta) return true;
  if (meta.fingerprint !== fingerprintOf(candidate)) return true;
  return Date.now() - meta.backfilledAt > MAX_STALE_MS;
}

// Bug real encontrado dic 2026 (pedido del dueño: "que cuentas de mierda estan en la base
// de datos... le doy a analizar y no carga"): el fingerprint de arriba solo sabe de precio/
// poder/nivel, asi que una cuenta que ya se habia backfillado ANTES de que
// backfillCharacterDetails empezara a guardar el resumen (nombre/equipo puesto, ver
// lib/scraper.ts) se sigue salteando -- su fingerprint sigue vigente, nada le cambio. Sin
// este chequeo aparte, ese dato nuevo tardaria hasta 7 dias (MAX_STALE_MS) en aparecer para
// cuentas que no cambiaron de precio/poder en el medio.
async function hasCachedSummary(transportID: number): Promise<boolean> {
  try {
    const snap = await nftCacheCol.doc(`${transportID}_summary`).get();
    return snap.exists;
  } catch {
    return false; // si falla la lectura, mejor forzar el backfill de nuevo que asumir que si esta
  }
}

interface DetailBackfillJobStateRaw {
  cursor?: number;
}

export interface DetailBackfillSummary {
  totalListed: number;
  checked: number;
  skipped: number;
  refreshed: number;
  errors: number;
  cursor: number;
  completedFullPass: boolean;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Pedido explicito del dueño (30 nov 2026): tener el detalle completo (equipo/espiritu/
// habilidades/etc -- los ~17 tipos que ya trae analyzeCharacter) de CADA cuenta publicada
// descargado de antemano, no solo on-demand cuando alguien busca/analiza. Mismo patron
// resumible que scanFullCatalog (catalogScan.ts): retoma desde el cursor guardado en
// job_state/detail-backfill, nunca intenta terminar el catalogo entero en una sola
// invocacion. La diferencia real con bajar TODO de nuevo cada vez: se salta por completo
// (cero llamadas a xdraco) cualquier cuenta cuyo precio/poder/nivel no cambio desde la
// ultima vez que se le bajo el detalle -- la primera vuelta completa va a tardar (cientos
// de cuentas x ~17 pedidos cada una), pero las vueltas siguientes son casi instantaneas
// porque la gran mayoria de las cuentas no cambiaron entre una pasada y la siguiente.
export async function backfillDetails(budgetMs: number = DEFAULT_BUDGET_MS): Promise<DetailBackfillSummary> {
  const startedAt = Date.now();

  const { candidates, trustworthy } = await readCachedListings();
  if (!trustworthy || candidates.length === 0) {
    return { totalListed: 0, checked: 0, skipped: 0, refreshed: 0, errors: 0, cursor: 0, completedFullPass: false };
  }

  // Orden estable por transportID -- el array que devuelve Firestore no viene en un orden
  // garantizado entre invocaciones, y el cursor necesita apuntar siempre al mismo lugar
  // relativo para no saltearse cuentas ni repetir de mas.
  const sorted = [...candidates].sort((a, b) => a.transportID - b.transportID);

  let cursor = 0;
  try {
    const stateSnap = await jobStateCol.doc(JOB_NAME).get();
    if (stateSnap.exists) {
      const prev = stateSnap.data() as DetailBackfillJobStateRaw;
      if (typeof prev.cursor === "number") cursor = prev.cursor;
    }
  } catch (err) {
    console.error("detailBackfill: no se pudo leer job_state previo, se arranca desde el cursor 0:", err);
  }
  if (cursor >= sorted.length) cursor = 0;

  let checked = 0;
  let skipped = 0;
  let refreshed = 0;
  let errors = 0;
  let completedFullPass = false;

  while (checked < sorted.length && Date.now() - startedAt < budgetMs) {
    const candidate = sorted[cursor];
    try {
      const meta = await readDetailMeta(candidate.transportID);
      if (needsBackfill(candidate, meta) || !(await hasCachedSummary(candidate.transportID))) {
        // Carrera contra un timeout propio -- backfillCharacterDetails() en si no tiene
        // limite de tiempo (ver lib/scraper.ts), asi que sin esto una sola cuenta colgada
        // bloquea el chequeo de presupuesto de ahi abajo indefinidamente. Usa
        // backfillCharacterDetails (no analyzeCharacter) porque esta YA conoce el
        // transportID del candidate -- se salta la resolucion por seq que analyzeCharacter
        // necesitaria desde cero, y de paso deja el resumen (nombre/equipo puesto) guardado
        // en cache para que Analizar lo pueda leer sin pedirlo en vivo (pedido del dueño:
        // "necesito descargar todo... para que todos puedan ver la info siempre").
        await Promise.race([
          backfillCharacterDetails(candidate),
          new Promise((_resolve, reject) =>
            setTimeout(() => reject(new Error("timeout analizando la cuenta")), ACCOUNT_TIMEOUT_MS),
          ),
        ]);
        await writeDetailMeta(candidate.transportID, {
          fingerprint: fingerprintOf(candidate),
          backfilledAt: Date.now(),
        });
        refreshed++;
        await sleep(ACCOUNT_PAUSE_MS);
      } else {
        skipped++;
      }
    } catch (err) {
      errors++;
      console.error(`detailBackfill: error en transportID=${candidate.transportID}:`, err);
    }

    cursor = (cursor + 1) % sorted.length;
    checked++;
    if (cursor === 0) completedFullPass = true;

    // Progreso persistido cuenta por cuenta (no solo al final) -- mismo motivo que
    // scanFullCatalog en catalogScan.ts: si esta invocacion se corta a la fuerza (limite
    // real de duracion de Vercel, no solo nuestro budgetMs interno) a mitad de camino, el
    // tick que viene retoma desde la siguiente cuenta, no pierde toda la tanda.
    try {
      await jobStateCol.doc(JOB_NAME).set({
        cursor,
        lastRunAt: FieldValue.serverTimestamp(),
        lastSummary: { totalListed: sorted.length, checked, skipped, refreshed, errors, completedFullPass },
      });
    } catch (err) {
      console.error("detailBackfill: error persistiendo job_state:", err);
    }
  }

  return { totalListed: sorted.length, checked, skipped, refreshed, errors, cursor, completedFullPass };
}
