import { NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase/admin";
import { usersCol } from "@/lib/firebase/collections";
import { sendMail } from "@/lib/email";
import { welcomeEmail } from "@/lib/emailTemplates";
import { clearSessionCookie, createSessionCookie, setSessionCookie } from "@/lib/firebase/session";
import { buildNewUserDoc, normalizeLocale } from "@/lib/users";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// El cliente llama a esto DESPUES de autenticarse con el SDK de Firebase en el
// navegador (signInWithEmailAndPassword / createUserWithEmailAndPassword / signInWithPopup
// de Google), mandando el idToken resultante. Lo cambiamos por una cookie de sesion
// httpOnly -- el idToken en si nunca se guarda en el navegador mas alla de ese momento.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const idToken = typeof body?.idToken === "string" ? body.idToken : "";
  const locale = typeof body?.locale === "string" ? body.locale : null;
  if (!idToken) {
    return NextResponse.json({ error: "Falta idToken" }, { status: 400 });
  }
  try {
    const decoded = await adminAuth.verifyIdToken(idToken);

    // Anti-bot (pedido del dueño, dic 2026): una cuenta creada con email/password no puede
    // iniciar sesion hasta confirmar el correo (ver verifyEmailEmail en
    // api/auth/register/route.ts). Google NUNCA cae aca -- decoded.email_verified ya llega
    // en true de entrada para ese provider, Firebase lo verifica por su cuenta. Se chequea
    // el provider explicito (no solo email_verified a secas) para no bloquear por error un
    // futuro provider que tampoco necesite esto.
    if (decoded.firebase?.sign_in_provider === "password" && !decoded.email_verified) {
      return NextResponse.json({ error: "Email sin verificar", code: "EMAIL_NOT_VERIFIED" }, { status: 403 });
    }

    const sessionCookie = await createSessionCookie(idToken);
    await setSessionCookie(sessionCookie);

    // El registro con email/password ya crea users/{uid} en /api/auth/register. Un
    // login con Google puede ser la primera vez que vemos a este uid (no paso por ese
    // endpoint), asi que lo creamos aca si todavia no existe -- nunca pisa un doc existente.
    const userRef = usersCol.doc(decoded.uid);
    const userSnap = await userRef.get();
    if (!userSnap.exists) {
      // Login con Google no tiene paso de "ingresar codigo de referido" (ese input solo
      // existe en el formulario de registro con email/password) -- si en el futuro hace
      // falta, se puede mandar el codigo por query param igual que se hace con el ?ref=
      // de la pagina de registro y leerlo aca tambien.
      await userRef.set(buildNewUserDoc({ email: decoded.email ?? "", name: decoded.name ?? "", locale }));

      // Try/catch propio (no el de afuera) -- si el correo falla, el login/registro con
      // Google ya se completo igual, no corresponde devolverle un 401 a alguien que SI
      // pudo entrar.
      try {
        const welcome = welcomeEmail(decoded.name ?? "", normalizeLocale(locale));
        if (decoded.email) {
          await sendMail({ to: decoded.email, subject: welcome.subject, html: welcome.html, text: welcome.text });
        }
      } catch (err) {
        console.error("session: no se pudo mandar el correo de bienvenida:", err);
      }
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "No se pudo crear la sesion" }, { status: 401 });
  }
}

export async function DELETE() {
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
