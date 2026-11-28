import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/firebase/session";
import { usersCol } from "@/lib/firebase/collections";
import { AVATAR_OPTIONS } from "@/app/avatars";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ code: "UNAUTHORIZED" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const avatarId = typeof body?.avatarId === "number" ? body.avatarId : null;
  if (avatarId === null || !AVATAR_OPTIONS.some((a) => a.id === avatarId)) {
    return NextResponse.json({ code: "INVALID_AVATAR" }, { status: 400 });
  }

  await usersCol.doc(user.uid).update({ avatarId });
  return NextResponse.json({ ok: true });
}
