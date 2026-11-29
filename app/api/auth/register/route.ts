import { NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase/admin";
import { usersCol } from "@/lib/firebase/collections";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { buildNewUserDoc } from "@/lib/users";
import { createReferralRecord, resolveReferralCode } from "@/lib/referrals";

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
  // Codigo de referido -- OPCIONAL (pedido explicito del dueño: "el ecosistema de
  // registro debe pedir codigo de referido como opcional"). Si viene un codigo no vacio
  // pero no matchea a ningun influencer, se rechaza el registro en vez de ignorarlo en
  // silencio -- mejor que el usuario corrija un typo a que pierda el 10% sin darse cuenta.
  const referralCodeRaw = typeof body?.referralCode === "string" ? body.referralCode.trim() : "";

  if (!email || !email.includes("@")) {
    return NextResponse.json({ code: "INVALID_EMAIL" }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ code: "WEAK_PASSWORD" }, { status: 400 });
  }
  if (!(await verifyTurnstileToken(captchaToken))) {
    return NextResponse.json({ code: "CAPTCHA_FAILED" }, { status: 400 });
  }

  let influencer: { uid: string } | null = null;
  if (referralCodeRaw) {
    influencer = await resolveReferralCode(referralCodeRaw);
    if (!influencer) {
      return NextResponse.json({ code: "INVALID_REFERRAL_CODE" }, { status: 400 });
    }
  }

  try {
    const userRecord = await adminAuth.createUser({ email, password, displayName: name || undefined });
    await usersCol.doc(userRecord.uid).set(
      buildNewUserDoc({
        email,
        name,
        referredByCode: influencer ? referralCodeRaw.trim().toUpperCase() : null,
        referredByUid: influencer?.uid ?? null,
      }),
    );
    if (influencer) {
      await createReferralRecord({
        referredUid: userRecord.uid,
        referredEmail: email,
        referredName: name,
        influencerUid: influencer.uid,
        influencerCode: referralCodeRaw.trim().toUpperCase(),
      });
    }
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
