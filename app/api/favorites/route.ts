import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { favoritesCol, type FavoriteDoc } from "@/lib/firebase/collections";
import { getCurrentUser } from "@/lib/firebase/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  const snap = await favoritesCol.where("userId", "==", user.uid).get();
  const favorites = snap.docs
    .map((doc) => {
      const data = doc.data() as FavoriteDoc;
      return {
        listingSeq: data.listingSeq,
        url: data.url,
        nivel: data.nivel,
        clase: data.clase,
        servidor: data.servidor,
        precioUsd: data.precioUsd,
        createdAt: data.createdAt?.toMillis?.() ?? 0,
      };
    })
    .sort((a, b) => b.createdAt - a.createdAt);

  return NextResponse.json({ favorites });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const b = (body ?? {}) as Record<string, unknown>;
  const listingSeq = typeof b.listingSeq === "string" ? b.listingSeq : "";
  if (!listingSeq) return NextResponse.json({ error: "Falta listingSeq" }, { status: 400 });

  const docId = `${user.uid}_${listingSeq}`;
  const doc: FavoriteDoc = {
    userId: user.uid,
    listingSeq,
    transportID: typeof b.transportID === "number" ? b.transportID : 0,
    nftID: typeof b.nftID === "string" ? b.nftID : "",
    url: typeof b.url === "string" ? b.url : "",
    nivel: typeof b.nivel === "number" ? b.nivel : 0,
    clase: typeof b.clase === "number" ? b.clase : 0,
    servidor: typeof b.servidor === "string" ? b.servidor : "",
    precioUsd: typeof b.precioUsd === "number" ? b.precioUsd : 0,
    createdAt: FieldValue.serverTimestamp() as unknown as FavoriteDoc["createdAt"],
  };
  await favoritesCol.doc(docId).set(doc);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const listingSeq = typeof (body as Record<string, unknown>)?.listingSeq === "string" ? (body as Record<string, unknown>).listingSeq as string : "";
  if (!listingSeq) return NextResponse.json({ error: "Falta listingSeq" }, { status: 400 });

  await favoritesCol.doc(`${user.uid}_${listingSeq}`).delete();
  return NextResponse.json({ ok: true });
}
