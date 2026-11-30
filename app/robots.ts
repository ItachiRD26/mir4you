import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/siteUrl";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // /admin ya da 404 fuera de local (ver lib/adminGuard.ts), pero lo sacamos del
        // crawling de todas formas; el resto son zonas atras de login, sin contenido
        // indexable propio (son los mismos filtros para cualquier visitante no logueado).
        disallow: ["/admin", "/api", "/dashboard", "/buscar", "/analizar", "/favoritos", "/alertas", "/cuenta"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
