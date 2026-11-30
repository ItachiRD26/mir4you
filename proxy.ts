import createIntlMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";
// Importado directo de sessionConstants (no de ./lib/firebase/session) -- ese archivo
// importa adminAuth de firebase-admin, que inicializa el Admin SDK a nivel de modulo y NO
// corre en el runtime Edge (donde corre este middleware). Importarlo de ahi arrastraba
// firebase-admin entero al bundle de Edge y tiraba 500 en produccion real (nov 2026,
// confirmado via logs de Vercel).
import { SESSION_COOKIE_NAME } from "./lib/firebase/sessionConstants";

const intlMiddleware = createIntlMiddleware(routing);

// El proxy corre en el Edge runtime, que no soporta el Admin SDK de Firebase (necesita
// APIs de Node). Por eso aca solo chequeamos que exista la cookie (UX rapida: redirige
// antes de renderizar nada protegido). La verificacion REAL y segura de la cookie
// (firma, expiracion, revocacion) pasa server-side en cada route/page via
// getCurrentUser() -- ver lib/firebase/session.ts. Nunca confiar en este proxy como
// unica barrera de seguridad.
const PROTECTED_PREFIXES = ["/dashboard", "/buscar", "/analizar", "/favoritos", "/alertas", "/cuenta"];

function stripLocale(pathname: string): string {
  for (const locale of routing.locales) {
    if (pathname === `/${locale}`) return "/";
    if (pathname.startsWith(`/${locale}/`)) return pathname.slice(locale.length + 1);
  }
  return pathname;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const pathWithoutLocale = stripLocale(pathname);
  const isProtected = PROTECTED_PREFIXES.some((p) => pathWithoutLocale.startsWith(p));

  if (isProtected && !request.cookies.has(SESSION_COOKIE_NAME)) {
    const localeMatch = routing.locales.find(
      (l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`),
    );
    const locale = localeMatch ?? routing.defaultLocale;
    const loginUrl = new URL(`/${locale}/login`, request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return intlMiddleware(request);
}

// "icon"/"apple-icon" quedan afuera a mano: son archivos de convencion de Next (generan
// /icon.svg y /apple-icon via app/icon.svg y app/apple-icon.tsx) -- /icon.svg ya escapaba
// solo por tener punto en la URL, pero /apple-icon no tiene extension en la URL final asi
// que el middleware lo tomaba como una pagina mas y lo mandaba a redirigir con locale,
// rompiendo el apple-touch-icon (bug real encontrado 2026-11-20 al agregar estos iconos).
// "admin" tambien queda afuera: app/admin vive fuera de [locale] (su propio layout con
// <html>/<body>, gateado por isLocalAdminAllowed en vez de i18n), asi que si este
// middleware lo tocara lo redirigiria a /es/admin y nunca entraria al route tree correcto.
// "opengraph-image" idem: vive en app/ (afuera de [locale], ver app/opengraph-image.tsx) a
// proposito para servir las 3 locales con un solo archivo -- sin esta exclusion el
// middleware lo manda a /es/opengraph-image, que no existe, y rompe el preview social
// (bug real encontrado al probar en local, nov 2026).
export const config = {
  matcher: ["/((?!api|_next|_vercel|icon|apple-icon|admin|opengraph-image|favicon.ico|.*\\..*).*)"],
};
