import { createHash } from "node:crypto";
import { FieldValue, type Timestamp } from "firebase-admin/firestore";
import { db } from "@/lib/firebase/admin";
import type { WatcherConfig } from "@/lib/types";

// Cuanto tiempo confiamos en un rechazo previo antes de volver a revisar la cuenta de
// verdad -- el inventario de una cuenta puede cambiar (se vendio/craftearon materiales),
// asi que no es "para siempre", pero 6h alcanza para que una tanda de busquedas seguidas
// retocando el precio no vuelva a pagar el costo de revisar inventario de cuentas que ya
// sabemos que no matchean estos filtros.
const TTL_MS = 6 * 60 * 60 * 1000;

const candidateChecksCol = db.collection("candidate_checks");

interface CandidateCheckDoc {
  transportID: number;
  matched: boolean;
  checkedAt: Timestamp;
}

// Hash SOLO de los filtros que hacen falta pedir el detalle (inventario) de la cuenta
// para evaluar -- precio/nivel/clase/servidor ya filtraron el pool ANTES de este punto
// via nft/lists (scanSaleList), asi que no afectan si una cuenta pasa o no esta parte, y
// dos busquedas con el mismo "que objetos buscar" pero distinto rango de precio
// comparten exactamente el mismo resultado cacheado para una cuenta dada.
function shapeKey(config: WatcherConfig): string {
  const shape = {
    itemFilters: [...config.itemFilters]
      .sort((a, b) => a.presetId.localeCompare(b.presetId))
      .map((f) => ({
        presetId: f.presetId,
        customSearchTerm: f.customSearchTerm,
        minQuantity: f.minQuantity,
        onlyTradeable: f.onlyTradeable,
        required: f.required,
        targetGrades: [...f.targetGrades].sort(),
        targetTiers: [...f.targetTiers].sort(),
      })),
    minSlotsUsed: config.minSlotsUsed,
    resourceEnabled: config.resourceEnabled,
    resourceType: config.resourceEnabled ? config.resourceType : null,
    resourceMin: config.resourceEnabled ? config.resourceMin : null,
  };
  return createHash("sha1").update(JSON.stringify(shape)).digest("hex").slice(0, 16);
}

// true si esta cuenta ya fue revisada contra este MISMO set de filtros de objetos/slots/
// recurso y no paso, hace menos de TTL_MS -- el llamador puede saltearse de una el fetch
// de inventario entero.
export async function wasRecentlyRejected(transportID: number, config: WatcherConfig): Promise<boolean> {
  try {
    const id = `${transportID}_${shapeKey(config)}`;
    const snap = await candidateChecksCol.doc(id).get();
    if (!snap.exists) return false;
    const data = snap.data() as CandidateCheckDoc;
    if (data.matched) return false;
    const checkedAtMs = data.checkedAt?.toMillis?.() ?? 0;
    return Date.now() - checkedAtMs < TTL_MS;
  } catch {
    // si falla leer el cache, mejor revisar la cuenta de verdad que saltearla por error
    return false;
  }
}

// Guarda si la cuenta paso o no el gate de objetos/slots/recurso contra este set de
// filtros -- independiente de si la cuenta sigue publicada o de su servidor (esos se
// revisan aparte y no dependen del inventario, asi que no entran en el cache).
export async function recordCandidateCheck(transportID: number, config: WatcherConfig, matched: boolean): Promise<void> {
  try {
    const id = `${transportID}_${shapeKey(config)}`;
    await candidateChecksCol.doc(id).set({
      transportID,
      matched,
      checkedAt: FieldValue.serverTimestamp(),
    });
  } catch {
    // el cache es una optimizacion, no algo de lo que dependa la busqueda -- si falla
    // escribirlo, la proxima vez simplemente no se saltea esta cuenta
  }
}
