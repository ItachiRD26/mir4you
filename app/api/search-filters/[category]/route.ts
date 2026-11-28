import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { searchFiltersCol, type SearchFilterDoc } from "@/lib/firebase/collections";
import { getCurrentUser } from "@/lib/firebase/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Categorias validas para guardar/recuperar el ultimo set de filtros usado. Se suma una
// por cada pagina de busqueda que adopte este guardado (por ahora solo PvP).
const VALID_CATEGORIES = new Set(["pvp"]);

export async function GET(_request: Request, { params }: { params: Promise<{ category: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  const { category } = await params;
  if (!VALID_CATEGORIES.has(category)) {
    return NextResponse.json({ error: "Categoria invalida" }, { status: 400 });
  }

  const doc = await searchFiltersCol.doc(`${user.uid}_${category}`).get();
  if (!doc.exists) return NextResponse.json({ criteria: null });

  const data = doc.data() as SearchFilterDoc;
  return NextResponse.json({ criteria: data.criteria });
}

export async function PUT(request: Request, { params }: { params: Promise<{ category: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  const { category } = await params;
  if (!VALID_CATEGORIES.has(category)) {
    return NextResponse.json({ error: "Categoria invalida" }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Body invalido" }, { status: 400 });
  }

  const doc: SearchFilterDoc = {
    userId: user.uid,
    category,
    criteria: body as Record<string, unknown>,
    updatedAt: FieldValue.serverTimestamp() as unknown as SearchFilterDoc["updatedAt"],
  };
  await searchFiltersCol.doc(`${user.uid}_${category}`).set(doc);
  return NextResponse.json({ ok: true });
}
