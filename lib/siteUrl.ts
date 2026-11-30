// Dominio final elegido: mir4hunter.com (todavia no comprado al escribir esto, nov 2026).
// Mientras tanto esto no rompe nada -- metadataBase/canonical/sitemap/robots simplemente
// van a apuntar a un dominio que aun no resuelve. El dia que se compre el dominio real, si
// termina siendo otro, basta con setear NEXT_PUBLIC_SITE_URL en Vercel (sin tocar codigo).
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://mir4hunter.com";

// "es" es el defaultLocale (ver i18n/routing.ts) -- next-intl sirve esas rutas SIN prefijo
// de locale en la URL ("/login", no "/es/login"), asi que cualquier URL absoluta construida
// a mano (sitemap, canonical, hreflang) tiene que replicar esa misma regla.
export function localeUrl(path: string, locale: string, defaultLocale: string): string {
  const prefix = locale === defaultLocale ? "" : `/${locale}`;
  return `${SITE_URL}${prefix}${path}`;
}
