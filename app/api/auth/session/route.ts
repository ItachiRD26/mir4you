import { NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase/admin";
import { usersCol } from "@/lib/firebase/collections";
import { clearSessionCookie, createSessionCookie, setSessionCookie } from "@/lib/firebase/session";
import { buildNewUserDoc } from "@/lib/users";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// El cliente llama a esto DESPUES de autenticarse con el SDK de Firebase en el
// navegador (signInWithEmailAndPassword / createUserWithEmailAndPassword / signInWithPopup
// de Google), mandando el idToken resultante. Lo cambiamos por una cookie de sesion
// httpOnly -- el idToken en si nunca se guarda en el navegador mas alla de ese momento.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const idToken = typeof body?.idToken === "string" ? body.idToken : "";
  if (!idToken) {
    return NextResponse.json({ error: "Falta idToken" }, { status: 400 });
  }
  try {
    const decoded = await adminAuth.verifyIdToken(idToken);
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
      await userRef.set(buildNewUserDoc({ email: decoded.email ?? "", name: decoded.name ?? "" }));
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
