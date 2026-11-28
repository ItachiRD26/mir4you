import { FieldValue } from "firebase-admin/firestore";
import { nftCacheCol, type NftCacheDoc } from "@/lib/firebase/collections";

// Cuanto tiempo se confia en un resultado de detalle ya cacheado antes de volver a pedirlo
// en vivo. Elegido a ojo (el usuario dejo la decision libre, "unas horas es razonable") en
// la misma linea que el TTL de 6h que ya usa lib/engine/candidateCache.ts para si una
// cuenta matcheo o no un set de filtros -- los ~17 endpoints de detalle (potential/codex/
// training/spirit/etc) solo cambian cuando el dueño de la cuenta juega e invierte en ella,
// no segundo a segundo, asi que 4h ya evita pedir de nuevo lo mismo dentro de una sesion
// normal de busquedas/Analizar sobre las mismas cuentas, sin quedar tan viejo como para
// mostrar datos claramente desactualizados.
export const DEFAULT_DETAIL_CACHE_TTL_MS = 4 * 60 * 60 * 1000;

function cacheDocId(transportID: number, dataType: string): string {
  return `${transportID}_${dataType}`;
}

// Read-through: si hay un doc fresco en nft_cache para esta cuenta+dataType, lo devuelve
// sin pegarle a la API en vivo; si no hay o esta vencido, llama a fetchFn (el fetcher real
// de lib/scraper.ts) y guarda el resultado para la proxima. Nunca tira: un fallo leyendo o
// escribiendo el cache no debe romper la busqueda/analisis que esta en curso, en el peor
// caso simplemente no se aprovecha el cache esa vez.
//
// OJO con donde se usa esto: solo tiene sentido para fetchers cuyo resultado depende
// UNICAMENTE de transportID (y como mucho de datos fijos de la cuenta, como su clase) --
// no para nada cuyo resultado cambia segun la config/filtros de la busqueda que lo pide
// (ver inspectInventory, que no pasa por aca, documentado en los call sites) ni para nada
// cuya frescura real importa mas que el ahorro de requests (ver isNftStillListed, idem).
export async function getCachedOrFetch<T>(
  transportID: number,
  dataType: string,
  fetchFn: () => Promise<T>,
  ttlMs: number = DEFAULT_DETAIL_CACHE_TTL_MS,
): Promise<T> {
  const id = cacheDocId(transportID, dataType);

  try {
    const snap = await nftCacheCol.doc(id).get();
    if (snap.exists) {
      const data = snap.data() as NftCacheDoc;
      const fetchedAtMs = data.fetchedAt?.toMillis?.() ?? 0;
      if (typeof data.payload === "string" && Date.now() - fetchedAtMs < ttlMs) {
        try {
          return JSON.parse(data.payload) as T;
        } catch {
          // doc corrupto o de un formato viejo -- se trata como cache miss, no se tumba
          // el llamador por esto.
        }
      }
    }
  } catch (err) {
    console.error(`detailCache: error leyendo cache ${id}, se pide en vivo:`, err);
  }

  const result = await fetchFn();

  try {
    await nftCacheCol.doc(id).set({
      transportID,
      dataType,
      payload: JSON.stringify(result),
      fetchedAt: FieldValue.serverTimestamp(),
    });
  } catch (err) {
    // El cache es una optimizacion, no algo de lo que dependa el flujo -- si falla
    // escribirlo, la proxima vez simplemente no se aprovecha y se vuelve a pedir en vivo.
    console.error(`detailCache: error escribiendo cache ${id}:`, err);
  }

  return result;
}
