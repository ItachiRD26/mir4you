import type { Timestamp } from "firebase-admin/firestore";
import type { ListCandidate, Match } from "@/lib/types";
import { db } from "./admin";

export interface UserDoc {
  email: string;
  name: string;
  createdAt: Timestamp;
  subscriptionStatus: "none" | "active" | "expired";
  subscriptionCurrentPeriodEnd: Timestamp | null;
  hasUsedFreeSearch: boolean;
  freeSearchUsedAt: Timestamp | null;
  // Ecosistema de referidos (pedido explicito del dueño, nov 2026): "solo tendran link
  // de referido los usuarios influencer que yo haga" -- role nunca lo elige el usuario,
  // solo se pone en "influencer" a mano desde el panel de admin (ver app/admin). Un
  // influencer tiene su propio referralCode unico para compartir; un usuario comun tiene
  // referredByCode/referredByUid si entro usando el codigo de alguien (capturado una sola
  // vez, en el registro, nunca se vuelve a pisar).
  role: "user" | "influencer";
  referralCode: string | null;
  referredByCode: string | null;
  referredByUid: string | null;
  // Se pone en true la PRIMERA vez que se le registra un pago (ver lib/referrals.ts,
  // recordPayment) -- evita que un usuario referido reciba el descuento de referido mas de
  // una vez (ej. si cancela y vuelve a pagar un mes despues).
  firstPaymentDiscountUsed: boolean;
  // Capturado automaticamente del segmento de locale de la URL en el momento del
  // registro/primer login (nunca preguntado aparte) -- unico lugar donde se decide en que
  // idioma mandarle los correos transaccionales a este usuario (ver lib/emailTemplates.ts).
  // No hay pantalla para cambiarlo todavia; si hace falta mas adelante, este es el campo a
  // exponer en un selector dentro de Cuenta.
  preferredLocale: "es" | "en" | "pt";
  // Marca que ya se le mando el correo de "tu suscripcion vence pronto" para el CICLO
  // ACTUAL (ver sendRenewalReminders en lib/subscriptions.ts) -- evita que el cron horario
  // se lo mande de nuevo cada hora mientras sigue dentro de la ventana de recordatorio. Se
  // resetea a null cada vez que se registra un pago nuevo (ver recordPayment en
  // lib/referrals.ts), asi el proximo ciclo tiene su propio recordatorio.
  renewalReminderSentAt: Timestamp | null;
  // Pedido del dueño, dic 2026: "que el usuario tenga que aceptarlos al crear una cuenta"
  // (Terminos y Politica de Privacidad) -- se estampa UNA sola vez, al crear la cuenta (ver
  // buildNewUserDoc en lib/users.ts), nunca se vuelve a tocar. Sirve de respaldo real de
  // cuando acepto, no solo un booleano sin fecha.
  termsAcceptedAt: Timestamp | null;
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
// Una busqueda guardada por nombre (Fase 7, dic 2026, pedido del dueño: "alerta por correo
// de cuando encuentras algo que estaban buscando") -- a diferencia de SearchFilterDoc (un
// solo doc que se sobreescribe por categoria), esto es una LISTA: el usuario puede tener
// varias alertas activas a la vez, cada una con su propio nombre y criterio. El cron de
// app/api/cron/alert-scan/route.ts recorre TODAS las de la coleccion en cada corrida,
// re-corre el mismo matcher que usa la busqueda en vivo de esa categoria contra el cache de
// nft_cache, y manda un correo cuando aparece un listing nuevo que no se le haya avisado
// todavia (ver AlertDeliveryDoc).
export interface SavedSearchDoc {
  userId: string;
  category: string;
  name: string;
  criteria: Record<string, unknown>;
  createdAt: Timestamp;
  lastCheckedAt: Timestamp | null;
}

// Un doc por (savedSearchId, listingSeq) ya avisado -- id = `${savedSearchId}_${listingSeq}`.
// Existe solo para que el cron nunca mande el mismo listing dos veces por la misma alerta;
// no se lee para nada mas (no es un historial para mostrarle al usuario).
export interface AlertDeliveryDoc {
  savedSearchId: string;
  userId: string;
  listingSeq: string;
  deliveredAt: Timestamp;
}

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

// Numeros REALES que muestra la landing (dic 2026, pedido del dueño: "los numeros de
// busqueda de cuentas debe ser un numero real" -- antes heroStatValue era un texto fijo en
// messages/*.json). Un solo doc (id "landing"), actualizado al final de cada corrida de
// scanFullCatalog (lib/engine/catalogScan.ts) con un count() barato sobre nft_cache en vez
// de que la landing misma tenga que contar nada en cada visita.
export interface SiteStatsDoc {
  totalListings: number;
  updatedAt: Timestamp;
}

// Un pago registrado para un usuario -- se escribe tanto a mano desde el panel de admin
// (boton "Registrar pago", recordedBy: "admin-manual") como por el webhook real de
// NOWPayments (recordedBy: "nowpayments", ver app/api/payments/nowpayments/webhook).
// id del doc = `${userId}_${Date.now()}` (ver lib/referrals.ts). "annual" se deja en el
// tipo aunque el plan anual se saco de la app (30 nov 2026, ver lib/pricing.ts) -- un
// PaymentDoc viejo puede seguir teniendo ese valor guardado, y PlanKey (los planes que SI
// se pueden comprar hoy) ya es un subconjunto de esto, asi que no hace falta angostarlo.
export interface PaymentDoc {
  userId: string;
  plan: "weekly" | "monthly" | "annual";
  // id de pago de NOWPayments (payment_id) -- null para pagos cargados a mano desde el
  // admin (recordedBy: "admin-manual"). Sirve como clave de idempotencia: el id del doc
  // es `np_${externalPaymentId}` cuando este campo esta presente (ver recordPayment en
  // lib/referrals.ts), asi que el MISMO pago de NOWPayments nunca se puede acreditar dos
  // veces aunque dispare mas de un camino a la vez -- el webhook (que para esta cuenta
  // confirmamos que no llega de forma confiable) Y el chequeo activo que hace /cuenta con
  // el NP_id del redirect (ver cuenta/actions.ts, dic 2026: "la clave esta en como
  // manejamos el NP").
  externalPaymentId: string | null;
  amountUsd: number;
  discountApplied: boolean;
  createdAt: Timestamp;
  recordedBy: "admin-manual" | "nowpayments";
}

// Un doc por usuario REFERIDO (id = su propio uid) -- el rollup que el panel de admin
// lee para mostrar "cuantos invito cada influencer, cuantos pagaron, cuanto le debo".
// Se crea una sola vez en el registro (si entro con un codigo valido) y se actualiza cada
// vez que ese usuario referido recibe un pago (ver recordPayment en lib/referrals.ts).
export interface ReferralDoc {
  referredUid: string;
  referredEmail: string;
  referredName: string;
  influencerUid: string;
  influencerCode: string;
  createdAt: Timestamp;
  hasPaid: boolean;
  totalPaidByReferredUsd: number;
  totalCommissionOwedUsd: number;
  commissionPaidOutUsd: number;
}

// Como se le paga una comision a un afiliado (pedido del dueño, dic 2026: "los usuarios
// para los pagos deben poner una direccion de deposito de USDT en la RED BSC o una
// direccion de WEMIX en la RED de wemix o en su efecto un BINANCE ID" -- exactamente estas
// 3 opciones, nada de texto libre). Las 3 redes son suficiente para que el dueño pague a
// mano desde su propia wallet/exchange; no hay integracion automatica con NOWPayments para
// esto (pedido explicito: "en vez de 100% automatico que estos pagos vayan al panel admin
// para revision").
export type PayoutMethod = "usdt_bsc" | "wemix" | "binance_id";

// Una solicitud de pago de comision hecha por un afiliado -- reemplaza el flujo anterior de
// "nos vamos a poner en contacto para coordinar el pago" (ver commissionEarnedEmail en
// lib/emailTemplates.ts) por algo que el dueño revisa el mismo desde /admin, con un SLA de
// 24-48hs (pedido del dueño). "amountUsd" es una FOTO del saldo debido en el momento de la
// solicitud (ver requestPayout en lib/referrals.ts) -- nunca se recalcula sola, asi que si
// llegan mas comisiones despues de pedir el pago no inflan esta solicitud ya hecha.
export interface PayoutRequestDoc {
  uid: string;
  amountUsd: number;
  method: PayoutMethod;
  // Direccion de wallet (USDT BSC / WEMIX) o Binance ID segun "method" -- un solo campo,
  // el formato esperado depende del metodo (ver validatePayoutDestination en
  // lib/referrals.ts).
  destination: string;
  status: "pending" | "paid" | "rejected";
  requestedAt: Timestamp;
  reviewedAt: Timestamp | null;
  reviewedBy: string | null;
  rejectionReason: string | null;
}

export const usersCol = db.collection("users");
export const paymentsCol = db.collection("payments");
export const referralsCol = db.collection("referrals");
export const payoutRequestsCol = db.collection("payout_requests");
// Mapa codigo -> influencerUid, id del doc = el codigo en mayusculas ("TILTOGAMES").
// Separado de users/{uid}.referralCode a proposito: buscar "quien es el dueño de este
// codigo" en el registro es un simple doc.get() por id (sin indices compuestos ni
// queries), en vez de un where("role","==",...).where("referralCode","==",...) sobre
// toda la coleccion de usuarios.
export const referralCodesCol = db.collection("referral_codes");
export const savedSearchesCol = db.collection("saved_searches");
export const alertDeliveriesCol = db.collection("alert_deliveries");
export const favoritesCol = db.collection("favorites");
export const searchFiltersCol = db.collection("search_filters");
export const searchJobsCol = db.collection("search_jobs");
export const nftCacheCol = db.collection("nft_cache");
export const jobStateCol = db.collection("job_state");
export const siteStatsCol = db.collection("site_stats");
