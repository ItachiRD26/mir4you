import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { checkGeneralCandidate } from "@/lib/engine/categories/general";
import { searchJobsCol, type SearchJobDoc } from "@/lib/firebase/collections";
import { getCurrentUser } from "@/lib/firebase/session";
import type { WatcherConfig } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Subido a 180s (igual que pvp/mineros/legendarios/analyze) al confirmar Vercel Pro --
// mas margen real para que una tanda lenta pueda avanzar mas antes de tener que cortar.
export const maxDuration = 180;

// Cuantos candidatos se revisan en detalle por tanda COMO MUCHO -- pensado para que una
// sola tanda nunca se acerque al limite de duracion del servidor en un dia normal. El
// cliente llama a esto en loop hasta que el trabajo queda "done".
const BATCH_SIZE = 3;

// Bug real (dic 2026, reportado por el dueño: "en busqueda queda esto: Unexpected token
// 'A', 'An error o'... is not valid JSON") -- checkGeneralCandidate atrapa sus propios
// errores de red, pero cada candidato puede hacer VARIOS pedidos en vivo (inventario,
// recursos, resumen, etc.), cada uno con sus propios reintentos (ver fetchJson en
// lib/scraper.ts) -- un dia que la API de MIR4 anda lenta, 3 candidatos pueden tardar mas
// de los 90s de maxDuration juntos. Cuando eso pasa, VERCEL mata la funcion a la fuerza
// ANTES de que el codigo llegue a su propio return -- la respuesta que le llega al cliente
// ya no es nuestro JSON, es la pagina de error generica de la plataforma ("An error
// occurred..."), de ahi el "no es JSON valido". Mismo patron que ya se uso en
// catalogScan.ts/detailBackfill.ts: cortar la tanda ANTES del limite real, nunca confiar en
// que "unos pocos candidatos" siempre entran comodos en el tiempo disponible.
const TICK_BUDGET_MS = 165_000;

async function loadOwnedJob(jobId: string, uid: string) {
  const ref = searchJobsCol.doc(jobId);
  const snap = await ref.get();
  if (!snap.exists) return null;
  const data = snap.data() as SearchJobDoc;
  if (data.userId !== uid) return null;
  return { ref, data };
}

export async function GET(_request: Request, { params }: { params: Promise<{ jobId: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  const { jobId } = await params;
  const job = await loadOwnedJob(jobId, user.uid);
  if (!job) return NextResponse.json({ error: "Busqueda no encontrada" }, { status: 404 });

  return NextResponse.json({
    jobId,
    status: job.data.status,
    checkedCount: job.data.checkedCount,
    candidatesFound: job.data.candidatesFound,
    matches: job.data.matches,
    criteria: job.data.criteria,
  });
}

// "Tick": procesa la proxima tanda de candidatos y devuelve el estado actualizado. Si el
// trabajo ya no esta "running" (terminado o cancelado), no hace nada y devuelve el estado
// tal cual esta -- asi el cliente puede llamarlo en loop sin preocuparse por el borde.
export async function POST(request: Request, { params }: { params: Promise<{ jobId: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  const { jobId } = await params;
  const job = await loadOwnedJob(jobId, user.uid);
  if (!job) return NextResponse.json({ error: "Busqueda no encontrada" }, { status: 404 });

  if (job.data.status !== "running") {
    return NextResponse.json({
      jobId,
      status: job.data.status,
      checkedCount: job.data.checkedCount,
      candidatesFound: job.data.candidatesFound,
      matches: job.data.matches,
    });
  }

  const config = job.data.criteria as unknown as WatcherConfig;
  const batch = job.data.candidates.slice(job.data.checkedCount, job.data.checkedCount + BATCH_SIZE);

  const startedAt = Date.now();
  const newMatches = [];
  let processed = 0;
  for (const candidate of batch) {
    if (request.signal.aborted) break;
    if (Date.now() - startedAt > TICK_BUDGET_MS) break;
    const match = await checkGeneralCandidate(config, candidate, job.data.rate);
    if (match) newMatches.push(match);
    processed++;
  }

  const checkedCount = Math.min(job.data.checkedCount + processed, job.data.candidatesFound);
  const matches = [...job.data.matches, ...newMatches];
  const status = checkedCount >= job.data.candidatesFound ? "done" : "running";

  await job.ref.update({
    checkedCount,
    matches,
    status,
    updatedAt: FieldValue.serverTimestamp(),
  });

  return NextResponse.json({ jobId, status, checkedCount, candidatesFound: job.data.candidatesFound, matches });
}

// Cancela un trabajo en curso ("Detener busqueda"). No para las requests a la API de
// MIR4 que ya estaban en vuelo dentro del tick actual, pero evita que el cliente dispare
// mas tandas y deja el trabajo marcado para que no aparezca como "corriendo" para siempre
// en busquedas recientes.
export async function DELETE(_request: Request, { params }: { params: Promise<{ jobId: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  const { jobId } = await params;
  const job = await loadOwnedJob(jobId, user.uid);
  if (!job) return NextResponse.json({ error: "Busqueda no encontrada" }, { status: 404 });

  if (job.data.status === "running") {
    await job.ref.update({ status: "cancelled", updatedAt: FieldValue.serverTimestamp() });
  }
  return NextResponse.json({ ok: true });
}
