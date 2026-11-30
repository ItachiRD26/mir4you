import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { localeUrl } from "@/lib/siteUrl";

// Solo las paginas de marketing publicas (home, login, registro, privacidad, terminos) --
// todo lo demas (dashboard/buscar/analizar/favoritos/alertas/cuenta) esta atras de login y
// no tiene contenido propio indexable (son los mismos filtros vacios para cualquiera sin
// sesion), asi que no suman nada en un sitemap y proxy.ts los redirige a /login de todas
// formas si un crawler sin cookie intentara entrar.
const PUBLIC_PATHS = ["", "/login", "/register", "/privacy", "/terms"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PATHS.map((path) => ({
    url: localeUrl(path, routing.defaultLocale, routing.defaultLocale),
    alternates: {
      languages: Object.fromEntries(
        routing.locales.map((locale) => [locale, localeUrl(path, locale, routing.defaultLocale)]),
      ),
    },
  }));
}
