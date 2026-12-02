import { NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase/admin";
import { usersCol } from "@/lib/firebase/collections";
import { sendMail } from "@/lib/email";
import { verifyEmailEmail } from "@/lib/emailTemplates";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { buildNewUserDoc, normalizeLocale } from "@/lib/users";
import { createReferralRecord, resolveReferralCode } from "@/lib/referrals";
import { SITE_URL } from "@/lib/siteUrl";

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
  // Pedido del dueño, dic 2026: "que el usuario tenga que aceptarlos al crear una cuenta"
  // -- register/page.tsx ya deshabilita el boton de submit sin el checkbox tildado, pero
  // esto revalida server-side (igual que WEAK_PASSWORD/CAPTCHA_FAILED abajo) por si alguien
  // le pega directo a este endpoint sin pasar por el formulario.
  const acceptedTerms = body?.acceptedTerms === true;
  // Codigo de referido -- OPCIONAL (pedido explicito del dueño: "el ecosistema de
  // registro debe pedir codigo de referido como opcional"). Si viene un codigo no vacio
  // pero no matchea a ningun influencer, se rechaza el registro en vez de ignorarlo en
  // silencio -- mejor que el usuario corrija un typo a que pierda el descuento sin darse cuenta.
  const referralCodeRaw = typeof body?.referralCode === "string" ? body.referralCode.trim() : "";
  // Idioma actual del formulario de registro -- unico lugar donde se decide en que idioma
  // mandarle los correos transaccionales a este usuario a futuro (ver preferredLocale en
  // lib/firebase/collections.ts, nunca preguntado aparte).
  const locale = typeof body?.locale === "string" ? body.locale : null;

  if (!email || !email.includes("@")) {
    return NextResponse.json({ code: "INVALID_EMAIL" }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ code: "WEAK_PASSWORD" }, { status: 400 });
  }
  if (!acceptedTerms) {
    return NextResponse.json({ code: "TERMS_NOT_ACCEPTED" }, { status: 400 });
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
        locale,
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

    // Registro con email/password -- pedido del dueño, dic 2026: "para evitar bots pedimos
    // confirmar el correo electronico a los que crean las cuentas con el mero correo, a los
    // de google no hace falta" (Google ya llega con emailVerified=true, ver gate en
    // api/auth/session/route.ts). Reemplaza el correo de bienvenida que se mandaba antes --
    // esta cuenta no es usable (no puede iniciar sesion) hasta que confirme este link, asi
    // que no tiene sentido mandarle dos correos distintos seguidos. Un correo que falla no
    // debe tumbar el registro -- el usuario ya quedo creado, solo se queda sin el correo
    // puntual (puede pedir que se lo reenvien, ver api/auth/resend-verification/route.ts).
    //
    // handleCodeInApp:true -- el link apunta DIRECTO a nuestra propia pagina /verify-email
    // con el oobCode en la URL, en vez de abrir la pagina generica alojada por Firebase (lo
    // que SI sigue usando passwordResetEmail). Pedido del dueño: "deberia de logear la
    // cuenta una vez le den a verificar correo" -- esa pagina (ver
    // app/[locale]/(marketing)/verify-email/page.tsx) aplica el oobCode server-side y loguea
    // directo, cosa que la pagina generica de Firebase no puede hacer por si sola.
    try {
      const verifyLink = await adminAuth.generateEmailVerificationLink(email, {
        url: `${SITE_URL}/verify-email`,
        handleCodeInApp: true,
      });
      const verify = verifyEmailEmail({ name, verifyLink }, normalizeLocale(locale));
      await sendMail({ to: email, subject: verify.subject, html: verify.html, text: verify.text });
    } catch (err) {
      console.error("register: no se pudo mandar el correo de verificacion:", err);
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
