import { NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// La pagina /verify-email (ver app/[locale]/(marketing)/verify-email/page.tsx) manda aca el
// oobCode que trae el link del correo de verificacion -- esto lo aplica SERVER-SIDE contra
// la API REST de Identity Toolkit (lo mismo que hace applyActionCode del SDK de cliente por
// adentro, pero el SDK de cliente no nos deja loguear a nadie despues: solo confirma el
// codigo, no entrega credenciales). Aca, una vez que Google confirma que el oobCode es
// valido (lo que prueba que quien llama de verdad hizo click en el link real que mandamos a
// ESE correo), generamos un custom token para esa cuenta y se lo devolvemos al cliente, que
// lo usa para iniciar sesion de verdad (signInWithCustomToken) sin pedirle la contraseña de
// nuevo -- pedido del dueño: "deberia de logear la cuenta una vez le den a verificar correo".
//
// Por que no hacerlo con el SDK de cliente (checkActionCode/applyActionCode) y despues
// confiar en el email que devuelve para armar el token aca: un oobCode es de un solo uso, asi
// que si el cliente ya lo aplico, este endpoint no podria volver a aplicarlo el mismo codigo
// -- haria falta mandarle el email "ya verificado" suelto al backend, y CUALQUIERA podria
// llamar a este endpoint con el email de otra persona ya verificada (ej. cualquier cuenta de
// Google) y loguearse como ella. Aplicando el oobCode UNA sola vez, aca, se cierra ese hueco:
// la unica prueba valida es poseer un oobCode real que Google todavia no haya consumido.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const oobCode = typeof (body as Record<string, unknown> | null)?.oobCode === "string" ? (body as Record<string, unknown>).oobCode as string : "";
  if (!oobCode) {
    return NextResponse.json({ error: "INVALID_CODE" }, { status: 400 });
  }

  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!apiKey) {
    console.error("complete-verification: falta NEXT_PUBLIC_FIREBASE_API_KEY");
    return NextResponse.json({ error: "UNKNOWN" }, { status: 500 });
  }

  try {
    const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:update?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ oobCode }),
    });
    const data = await res.json();
    if (!res.ok || typeof data?.email !== "string") {
      return NextResponse.json({ error: "INVALID_CODE" }, { status: 400 });
    }

    // Defensa en profundidad -- no nos quedamos solo con lo que dijo la respuesta de la API
    // REST, releemos el estado real de la cuenta via Admin SDK antes de emitir un token.
    const userRecord = await adminAuth.getUserByEmail(data.email as string);
    if (!userRecord.emailVerified) {
      return NextResponse.json({ error: "INVALID_CODE" }, { status: 400 });
    }

    const customToken = await adminAuth.createCustomToken(userRecord.uid);
    return NextResponse.json({ ok: true, customToken });
  } catch (err) {
    console.error("complete-verification: no se pudo aplicar el oobCode:", err);
    return NextResponse.json({ error: "INVALID_CODE" }, { status: 400 });
  }
}
