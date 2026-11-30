import { cookies } from "next/headers";
import { adminAuth } from "./admin";
import { SESSION_COOKIE_NAME } from "./sessionConstants";

export { SESSION_COOKIE_NAME };
const SESSION_EXPIRES_IN_MS = 14 * 24 * 60 * 60 * 1000; // 14 dias

export async function createSessionCookie(idToken: string): Promise<string> {
  return adminAuth.createSessionCookie(idToken, { expiresIn: SESSION_EXPIRES_IN_MS });
}

export async function setSessionCookie(sessionCookie: string) {
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, sessionCookie, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_EXPIRES_IN_MS / 1000,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(SESSION_COOKIE_NAME);
}

export async function getCurrentUser() {
  const store = await cookies();
  const sessionCookie = store.get(SESSION_COOKIE_NAME)?.value;
  if (!sessionCookie) return null;
  try {
    // checkRevoked=false (antes true): ese chequeo hace una llamada de red EXTRA al
    // backend de Google en cada carga de pagina protegida -- si esa llamada puntual
    // falla (timeout, blip de red entre el serverless de Vercel y Google), tira error y
    // manda al usuario a /login de nuevo aunque la cookie en si sea perfectamente
    // valida. Reporte real (30 nov 2026): el dueño confirmo cookie presente con expiry
    // normal pero igual lo mandaba a loguearse de nuevo -- sin este chequeo, la
    // verificacion es solo validar la firma/expiracion del JWT (sin red), mucho mas
    // confiable. Se pierde "cerrar sesion remota al instante" (revocar solo surte efecto
    // cuando el cookie expira solo, hasta 14 dias) -- aceptable para este producto, no
    // hay panel de "cerrar sesion en todos los dispositivos" que dependa de esto.
    return await adminAuth.verifySessionCookie(sessionCookie, false);
  } catch (err) {
    // Reporte real (30 nov 2026): el dueño confirmo que la cookie SI esta presente en el
    // navegador (DevTools -> Application -> Cookies, expiry normal) pero igual lo mandaba
    // a /login -- sin este log no habia forma de saber si era revocacion, expiracion real,
    // o algun error de verificacion distinto, porque este catch tragaba todo en silencio.
    const code = (err as { code?: string })?.code ?? "unknown";
    console.error(`getCurrentUser: verifySessionCookie fallo (${code}):`, (err as Error)?.message ?? err);
    return null;
  }
}
