import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { db } from "@/lib/firebase/admin";
import {
  alertDeliveriesCol,
  savedSearchesCol,
  usersCol,
  type AlertDeliveryDoc,
  type SavedSearchDoc,
  type UserDoc,
} from "@/lib/firebase/collections";
import type { WatcherConfig } from "@/lib/types";
import { parseGeneralCriteria } from "@/lib/validation/generalCriteria";
import { parsePvpCriteria } from "@/lib/validation/pvpCriteria";
import { parseMinerosCriteria } from "@/lib/validation/minerosCriteria";
import { parseLegendariosCriteria } from "@/lib/validation/legendariosCriteria";
import { checkGeneralCandidate, scanGeneralCandidates } from "@/lib/engine/categories/general";
import { runPvpSearch, type PvpCriteria } from "@/lib/engine/categories/pvp";
import { runMinerosSearch, type MinerosCriteria } from "@/lib/engine/categories/mineros";
import { runLegendariosSearch, type LegendariosCriteria } from "@/lib/engine/categories/legendarios";
import { sendMail } from "@/lib/email";
import { alertMatchEmail, type AlertMatchSummary } from "@/lib/emailTemplates";

// Las 6 categorias de "Inventario" (materiales, equipamiento, piedras magicas,
// invocaciones, recursos) comparten el mismo motor de matching (lib/engine/categories/
// general.ts, itemFilters/resourceFilters libres) -- pvp/mineros/legendarios son motores
// bespoke cada uno (ver comentario en checkGeneralCandidate/runPvpSearch). Esta lista
// decide que parser/matcher usar para una alerta guardada de cada categoria.
const GENERAL_FAMILY_CATEGORIES = new Set([
  "materials-fabrication",
  "materials-growth",
  "equipment",
  "magic-stones",
  "sundry",
  "resources",
]);

// Valida un criterio de alerta con el MISMO parser que usa la busqueda en vivo de esa
// categoria -- asi una alerta guardada nunca puede divergir de lo que la busqueda manual
// hubiera aceptado.
function validateAlertCriteria(category: string, criteria: unknown): { criteria: Record<string, unknown> } | { error: string } {
  if (GENERAL_FAMILY_CATEGORIES.has(category)) {
    const parsed = parseGeneralCriteria(criteria);
    return "error" in parsed ? parsed : { criteria: parsed.config as unknown as Record<string, unknown> };
  }
  if (category === "pvp") {
    const parsed = parsePvpCriteria(criteria);
    return "error" in parsed ? parsed : { criteria: parsed.criteria as unknown as Record<string, unknown> };
  }
  if (category === "mineros") {
    const parsed = parseMinerosCriteria(criteria);
    return "error" in parsed ? parsed : { criteria: parsed.criteria as unknown as Record<string, unknown> };
  }
  if (category === "legendarios") {
    const parsed = parseLegendariosCriteria(criteria);
    return "error" in parsed ? parsed : { criteria: parsed.criteria as unknown as Record<string, unknown> };
  }
  return { error: "Categoria desconocida" };
}

// Tope generoso pero real -- evita que una cuenta deje criterios anchos corriendo sin
// limite (cada alerta activa le cuesta requests a xdraco en cada corrida del cron).
const MAX_SAVED_SEARCHES_PER_USER = 20;

export async function createSavedSearch(params: {
  userId: string;
  category: string;
  name: string;
  criteria: unknown;
}): Promise<{ id: string } | { error: string }> {
  const validated = validateAlertCriteria(params.category, params.criteria);
  if ("error" in validated) return validated;

  const existing = await savedSearchesCol.where("userId", "==", params.userId).get();
  if (existing.size >= MAX_SAVED_SEARCHES_PER_USER) return { error: "LIMIT_REACHED" };

  const name = params.name.trim().slice(0, 80) || params.category;
  const doc: Omit<SavedSearchDoc, "createdAt"> & { createdAt: FirebaseFirestore.FieldValue } = {
    userId: params.userId,
    category: params.category,
    name,
    criteria: validated.criteria,
    createdAt: FieldValue.serverTimestamp(),
    lastCheckedAt: null,
  };
  const ref = await savedSearchesCol.add(doc);
  return { id: ref.id };
}

export async function listSavedSearches(userId: string): Promise<Array<SavedSearchDoc & { id: string }>> {
  const snap = await savedSearchesCol.where("userId", "==", userId).get();
  return snap.docs
    .map((d) => ({ id: d.id, ...(d.data() as SavedSearchDoc) }))
    .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
}

export async function deleteSavedSearch(userId: string, id: string): Promise<{ ok: true } | { error: string }> {
  const ref = savedSearchesCol.doc(id);
  const snap = await ref.get();
  if (!snap.exists) return { error: "NOT_FOUND" };
  if ((snap.data() as SavedSearchDoc).userId !== userId) return { error: "FORBIDDEN" };
  await ref.delete();
  return { ok: true };
}

// Presupuesto de tiempo para revisar en detalle el pool de UNA alerta de la familia
// "general" -- a diferencia de pvp/mineros/legendarios (que ya traen su propio tope fijo
// de 10 candidatos, ver runPvpSearch/runMinerosSearch/runLegendariosSearch), el pool de
// itemFilters libres puede ser grande, asi que esto corta por tiempo en vez de por cantidad.
const GENERAL_FAMILY_DETAIL_BUDGET_MS = 15_000;
// Presupuesto total de UNA corrida del cron completo, sumando TODAS las alertas
// guardadas -- mismo espiritu que detailBackfill.ts: si se acerca al limite real de
// duracion de Vercel, corta y deja el resto para la proxima corrida en vez de arriesgar un
// FUNCTION_INVOCATION_TIMEOUT a mitad de un update de Firestore. Subido al doble (45s ->
// 90s) dic 2026 junto con maxDuration=120 del route, al confirmar Vercel Pro.
const RUN_BUDGET_MS = 90_000;

async function matchesForSavedSearch(saved: SavedSearchDoc): Promise<AlertMatchSummary[]> {
  if (GENERAL_FAMILY_CATEGORIES.has(saved.category)) {
    const config = saved.criteria as unknown as WatcherConfig;
    const { candidates, rate } = await scanGeneralCandidates(config);
    const matches: AlertMatchSummary[] = [];
    const deadline = Date.now() + GENERAL_FAMILY_DETAIL_BUDGET_MS;
    for (const candidate of candidates) {
      if (Date.now() > deadline) break;
      const match = await checkGeneralCandidate(config, candidate, rate);
      if (match) matches.push(match);
    }
    return matches;
  }
  if (saved.category === "pvp") {
    const { matches } = await runPvpSearch(saved.criteria as unknown as PvpCriteria);
    return matches;
  }
  if (saved.category === "mineros") {
    const { matches } = await runMinerosSearch(saved.criteria as unknown as MinerosCriteria);
    return matches;
  }
  if (saved.category === "legendarios") {
    const { matches } = await runLegendariosSearch(saved.criteria as unknown as LegendariosCriteria);
    return matches;
  }
  return [];
}

export interface AlertScanSummary {
  processed: number;
  emailsSent: number;
  errors: number;
}

// El corazon del cron (ver app/api/cron/alert-scan/route.ts): re-corre el matcher real de
// cada alerta guardada, y manda UN correo por alerta cuando aparece algo que todavia no se
// le aviso (dedupe via alert_deliveries, un doc por listing ya entregado). Cada alerta se
// procesa en su propio try/catch -- que una falle (ej. xdraco lento en ese momento) nunca
// debe frenar al resto.
export async function runAlertScan(): Promise<AlertScanSummary> {
  const snap = await savedSearchesCol.get();
  const startedAt = Date.now();
  let processed = 0;
  let emailsSent = 0;
  let errors = 0;

  const userCache = new Map<string, UserDoc | null>();
  async function getUser(userId: string): Promise<UserDoc | null> {
    if (userCache.has(userId)) return userCache.get(userId) ?? null;
    const data = (await usersCol.doc(userId).get()).data() as UserDoc | undefined;
    userCache.set(userId, data ?? null);
    return data ?? null;
  }

  for (const docSnap of snap.docs) {
    if (Date.now() - startedAt > RUN_BUDGET_MS) break;

    const id = docSnap.id;
    const saved = docSnap.data() as SavedSearchDoc;
    processed++;

    try {
      const user = await getUser(saved.userId);
      if (!user) continue; // cuenta borrada -- nada que avisarle

      const matches = await matchesForSavedSearch(saved);
      if (matches.length === 0) {
        await docSnap.ref.update({ lastCheckedAt: Timestamp.now() });
        continue;
      }

      const deliveredSnap = await alertDeliveriesCol.where("savedSearchId", "==", id).get();
      const delivered = new Set(deliveredSnap.docs.map((d) => (d.data() as AlertDeliveryDoc).listingSeq));
      const newMatches = matches.filter((m) => !delivered.has(m.id));

      if (newMatches.length > 0) {
        const email = alertMatchEmail(
          { name: user.name, alertName: saved.name, matches: newMatches.slice(0, 10) },
          user.preferredLocale,
        );
        await sendMail({ to: user.email, subject: email.subject, html: email.html, text: email.text });
        emailsSent++;

        const batch = db.batch();
        for (const m of newMatches) {
          const deliveryDoc: AlertDeliveryDoc = {
            savedSearchId: id,
            userId: saved.userId,
            listingSeq: m.id,
            deliveredAt: Timestamp.now(),
          };
          batch.set(alertDeliveriesCol.doc(`${id}_${m.id}`), deliveryDoc);
        }
        await batch.commit();
      }

      await docSnap.ref.update({ lastCheckedAt: Timestamp.now() });
    } catch (err) {
      errors++;
      console.error(`alert-scan: error procesando saved_search ${id}:`, err);
    }
  }

  return { processed, emailsSent, errors };
}
