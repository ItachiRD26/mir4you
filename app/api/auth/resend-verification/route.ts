import { NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase/admin";
import { usersCol, type UserDoc } from "@/lib/firebase/collections";
import { sendMail } from "@/lib/email";
import { verifyEmailEmail } from "@/lib/emailTemplates";
import { isEmailThrottled } from "@/lib/emailThrottle";
import { normalizeLocale } from "@/lib/users";
import { SITE_URL } from "@/lib/siteUrl";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Lo llaman tanto Login (cuando el gate de api/auth/session devuelve EMAIL_NOT_VERIFIED) como
// la pantalla de "revisa tu correo" de Register, si el primer envio se perdio o el link ya
// vencio. Mismo criterio anti-enumeracion que forgot-password: SIEMPRE devuelve ok:true,
// exista o no el email, y sin importar si ya esta verificado -- nunca le confirma a quien
// llama en que estado esta una cuenta ajena.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const b = (body ?? {}) as Record<string, unknown>;
  const email = typeof b.email === "string" ? b.email.trim().toLowerCase() : "";
  const bodyLocale = typeof b.locale === "string" ? b.locale : null;

  if (email && email.includes("@") && !(await isEmailThrottled(email))) {
    try {
      const userRecord = await adminAuth.getUserByEmail(email);
      // Un login con Google no tiene password en providerData -- nunca hace falta
      // reenviarle nada, ya esta verificado de entrada.
      const isPasswordAccount = userRecord.providerData.some((p) => p.providerId === "password");
      if (isPasswordAccount && !userRecord.emailVerified) {
        // handleCodeInApp:true -- ver el comentario en api/auth/register/route.ts, mismo
        // link que logea directo via /verify-email en vez de la pagina generica de Firebase.
        const verifyLink = await adminAuth.generateEmailVerificationLink(email, {
          url: `${SITE_URL}/verify-email`,
          handleCodeInApp: true,
        });
        const userDoc = (await usersCol.doc(userRecord.uid).get()).data() as UserDoc | undefined;
        const name = userDoc?.name || userRecord.displayName || "";
        const locale = userDoc?.preferredLocale ?? normalizeLocale(bodyLocale);

        const content = verifyEmailEmail({ name, verifyLink }, locale);
        await sendMail({ to: email, subject: content.subject, html: content.html, text: content.text });
      }
    } catch (err) {
      // auth/user-not-found cae aca a proposito -- se ignora, ver comentario de arriba.
      console.error("resend-verification: no se pudo generar/mandar el correo:", err);
    }
  }

  return NextResponse.json({ ok: true });
}
