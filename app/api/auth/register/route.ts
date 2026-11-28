import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase/admin";
import { usersCol } from "@/lib/firebase/collections";
import { verifyTurnstileToken } from "@/lib/turnstile";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Devuelve SIEMPRE un codigo estable (nunca el mensaje crudo de Firebase) -- el cliente
// lo traduce con next-intl segun el idioma del usuario. Asi nunca se le muestra a un
// usuario un error tipo "Firebase: Error (auth/email-already-in-use)."
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const captchaToken = typeof body?.captchaToken === "string" ? body.captchaToken : "";

  if (!email || !email.includes("@")) {
    return NextResponse.json({ code: "INVALID_EMAIL" }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ code: "WEAK_PASSWORD" }, { status: 400 });
  }
  if (!(await verifyTurnstileToken(captchaToken))) {
    return NextResponse.json({ code: "CAPTCHA_FAILED" }, { status: 400 });
  }

  try {
    const userRecord = await adminAuth.createUser({ email, password, displayName: name || undefined });
    await usersCol.doc(userRecord.uid).set({
      email,
      name: name || "",
      createdAt: FieldValue.serverTimestamp(),
      telegramChatId: null,
      telegramLinkToken: null,
      subscriptionStatus: "none",
      subscriptionCurrentPeriodEnd: null,
      hasUsedFreeSearch: false,
      freeSearchUsedAt: null,
      avatarId: null,
    });
    return NextResponse.json({ ok: true, uid: userRecord.uid });
  } catch (err) {
    const firebaseCode = (err as { code?: string })?.code;
    if (firebaseCode === "auth/email-already-exists") {
      return NextResponse.json({ code: "EMAIL_ALREADY_EXISTS" }, { status: 409 });
    }
    console.error("register failed:", err);
    return NextResponse.json({ code: "UNKNOWN" }, { status: 500 });
  }
}
