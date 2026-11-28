import type { Timestamp } from "firebase-admin/firestore";
import type { ListCandidate, Match } from "@/lib/types";
import { db } from "./admin";

export interface UserDoc {
  email: string;
  name: string;
  createdAt: Timestamp;
  telegramChatId: string | null;
  telegramLinkToken: string | null;
  subscriptionStatus: "none" | "active" | "expired";
  subscriptionCurrentPeriodEnd: Timestamp | null;
  hasUsedFreeSearch: boolean;
  freeSearchUsedAt: Timestamp | null;
  // Indice dentro de AVATAR_OPTIONS (app/avatars.ts) -- null = sin elegir, se muestra
  // iniciales por defecto.
  avatarId: number | null;
}

// Guarda el ULTIMO set de filtros que el usuario uso en una categoria de busqueda, para
// que la proxima vez que entre a esa pagina (desde cualquier dispositivo, al estar atado
// a su uid) aparezca tal cual la dejo. Distinto de `saved_searches` (Fase 7: busquedas
// con nombre + alertas) -- esto es un solo doc por categoria que se sobreescribe cada vez
// que buscas, no una lista de busquedas guardadas.
export interface SearchFilterDoc {
  userId: string;
  category: string;
  criteria: Record<string, unknown>;
  updatedAt: Timestamp;
}

// Una busqueda "ancha" (ej. Busqueda General) procesada como trabajo de fondo en vez de
// una sola request sincronica: se crea el doc con el pool COMPLETO de candidatos ya
// ordenado por Power Score, y despues se va proceando de a tandas cortas (ver
// app/api/search/general/jobs/[jobId]/route.ts) hasta terminarlos a TODOS, sin importar
// cuanto tarde -- cada tanda es corta asi nunca pega contra el limite de duracion del
// servidor, pase lo que pase con el tamanio del pool. De paso, al quedar guardado en
// Firestore, sirve como "busquedas recientes" (se puede retomar si el usuario recarga o
// revisar los resultados despues sin tener que volver a buscar).
export interface SearchJobDoc {
  userId: string;
  category: string;
  criteria: Record<string, unknown>;
  status: "running" | "done" | "cancelled";
  rate: number;
  candidates: ListCandidate[];
  checkedCount: number;
  candidatesFound: number;
  matches: Match[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface FavoriteDoc {
  userId: string;
  listingSeq: string;
  transportID: number;
  nftID: string;
  url: string;
  nivel: number;
  clase: number;
  servidor: string;
  precioUsd: number;
  createdAt: Timestamp;
}

// Cache local de TODO lo que ya se pidio alguna vez a la API de MIR4 sobre una cuenta,
// para no tener que volver a pedirlo en vivo cada vez. Un doc por {transportID, dataType}
// (id = "{transportID}_{dataType}"):
//   - dataType "listing": lo que ya trae nft/lists gratis (nivel/poder/precio/clase/
//     stats de combate) para CADA cuenta publicada hoy en xdraco -- lo escribe el barrido
//     recurrente completo (ver lib/engine/catalogScan.ts), no una busqueda puntual.
//   - cualquier otro dataType ("potential", "codex", "stats", "building", "resources",
//     "summary", "training", "spirit", "magicstone", "mysticalpiece", "cosmicharmony",
//     "dragon", "magicorb", "holystuff", "skills", "succession", "holypuzzle",
//     "tradehistory", "inventory"): resultado de UNO de los ~17 fetchers de detalle de
//     lib/scraper.ts, cacheado de forma perezosa (read-through) por lib/engine/detailCache.ts
//     la primera vez que algun flujo (una busqueda, Analizar) pide esa cuenta puntual.
// "payload" se guarda como JSON.stringify del resultado tal cual lo devuelve cada fetcher,
// NO como objeto/array anidado directo -- varios fetchers devuelven arrays de arrays (ej.
// SpiritInfo.setsEquipados: SpiritPortrait[][]) y Firestore no permite un array que
// contenga otro array como valor directo. Guardarlo como string evita ese problema para
// cualquier forma, sin tener que mantener una lista de excepciones por dataType.
export interface NftCacheDoc {
  transportID: number;
  dataType: string;
  payload: string;
  fetchedAt: Timestamp;
}

// Progreso resumible de un job de fondo recurrente (de momento solo "catalog-scan", ver
// lib/engine/catalogScan.ts) -- un doc por jobName. "cursor" es un indice generico (el job
// decide que significa, ej. "que chunk de clase+nivel sigue"); campos extra especificos de
// un job (ej. "cycleId" en catalog-scan) se guardan sueltos en el mismo doc, no entran en
// este tipo generico.
export interface JobStateDoc {
  cursor: number;
  lastRunAt: Timestamp;
  lastSummary: Record<string, unknown>;
}

export const usersCol = db.collection("users");
export const paymentsCol = db.collection("payments");
export const savedSearchesCol = db.collection("saved_searches");
export const alertDeliveriesCol = db.collection("alert_deliveries");
export const favoritesCol = db.collection("favorites");
export const searchFiltersCol = db.collection("search_filters");
export const searchJobsCol = db.collection("search_jobs");
export const nftCacheCol = db.collection("nft_cache");
export const jobStateCol = db.collection("job_state");
