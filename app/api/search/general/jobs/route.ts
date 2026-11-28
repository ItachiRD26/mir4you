import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { canSearch } from "@/lib/access";
import { scanGeneralCandidates } from "@/lib/engine/categories/general";
import { searchJobsCol, type SearchJobDoc } from "@/lib/firebase/collections";
import { getCurrentUser } from "@/lib/firebase/session";
import { parseGeneralCriteria } from "@/lib/validation/generalCriteria";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Categorias validas para este mismo endpoint "general de jobs" -- todas comparten el
// mismo motor de busqueda (WatcherConfig/itemFilters libres), asi que no hace falta
// duplicar la ruta por categoria, solo separar las "busquedas recientes" de cada una.
// "materials-fabrication"/"materials-growth" reemplazan a "materials" (nov 2026: la
// pagina de Materiales se separo en Fabricacion/Crecimiento, ver
// buscar/materiales-fabricacion y buscar/materiales-crecimiento) -- "general" se deja
// como alias historico (jobs viejos guardados con esa categoria antes de la separacion).
const VALID_JOB_CATEGORIES = new Set([
  "general",
  "materials-fabrication",
  "materials-growth",
  "equipment",
  "magic-stones",
  "sundry",
  "resources",
]);
const DEFAULT_CATEGORY = "general";

// Lista las ultimas busquedas del usuario en esta categoria -- "busquedas recientes".
// Solo un resumen liviano (no el array completo de matches/candidates, que puede pesar);
// el detalle se trae con GET /jobs/[jobId] cuando el usuario entra a una puntual.
export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const categoryParam = searchParams.get("category");
  const category = categoryParam && VALID_JOB_CATEGORIES.has(categoryParam) ? categoryParam : DEFAULT_CATEGORY;

  // Ordenado y recortado en JS (no .orderBy en la query) para no necesitar un indice
  // compuesto de Firestore -- mismo patron que favoritesCol en app/api/favorites/route.ts.
  const snap = await searchJobsCol.where("userId", "==", user.uid).where("category", "==", category).get();

  const jobs = snap.docs
    .map((doc) => {
      const data = doc.data() as SearchJobDoc;
      return {
        jobId: doc.id,
        status: data.status,
        checkedCount: data.checkedCount,
        candidatesFound: data.candidatesFound,
        matchesCount: data.matches.length,
        criteria: data.criteria,
        createdAt: data.createdAt?.toMillis?.() ?? 0,
      };
    })
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 10);

  return NextResponse.json({ jobs });
}

// Crea un trabajo de busqueda: escanea TODO el pool (barato, un puñado de requests a
// nft/lists) y lo guarda ordenado por Power Score, sin revisar todavia el detalle de
// ninguna cuenta -- eso lo hace el cliente llamando a POST /jobs/[jobId] (tick) en tandas
// cortas, las veces que haga falta hasta terminar el pool entero, sin importar cuanto
// tarde ni cuantos candidatos haya.
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  const gate = await canSearch(user.uid);
  if (!gate.allowed) {
    return NextResponse.json(
      { error: "Necesitas una suscripcion activa para seguir buscando", code: "PAYWALL" },
      { status: 402 },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = parseGeneralCriteria(body);
  if ("error" in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }
  const bodyCategory = body && typeof body === "object" ? (body as Record<string, unknown>).category : undefined;
  const category =
    typeof bodyCategory === "string" && VALID_JOB_CATEGORIES.has(bodyCategory) ? bodyCategory : DEFAULT_CATEGORY;

  try {
    const { candidates, rate } = await scanGeneralCandidates(parsed.config);

    const jobDoc: SearchJobDoc = {
      userId: user.uid,
      category,
      criteria: parsed.config as unknown as Record<string, unknown>,
      status: "running",
      rate,
      candidates,
      checkedCount: 0,
      candidatesFound: candidates.length,
      matches: [],
      createdAt: FieldValue.serverTimestamp() as unknown as SearchJobDoc["createdAt"],
      updatedAt: FieldValue.serverTimestamp() as unknown as SearchJobDoc["updatedAt"],
    };
    const ref = await searchJobsCol.add(jobDoc);

    return NextResponse.json({
      jobId: ref.id,
      status: jobDoc.status,
      candidatesFound: jobDoc.candidatesFound,
      checkedCount: 0,
      matches: [],
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "No se pudo iniciar la busqueda" },
      { status: 500 },
    );
  }
}
