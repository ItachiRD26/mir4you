import type { Metadata } from "next";
import { Fraunces, Inter, JetBrains_Mono, Sora } from "next/font/google";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/siteUrl";
import "../globals.css";

const sora = Sora({
  variable: "--font-display-src",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-ui-src",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-data-src",
  subsets: ["latin"],
});

// Serif de titulares para landing/login/registro (clase utilitaria font-headline, ver
// globals.css) -- el dashboard/busqueda se queda con Sora (font-display) tal cual estaba,
// esto es exclusivo de las paginas de marketing. Fraunces es variable (ejes de peso y
// optical size), asi que un solo import cubre desde titulares enormes hasta subtitulos.
const fraunces = Fraunces({
  variable: "--font-headline-src",
  subsets: ["latin"],
  axes: ["opsz", "SOFT"],
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });

  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t("title"), template: "%s · MIR4Hunter" },
    description: t("description"),
    openGraph: {
      title: t("title"),
      description: t("description"),
      siteName: "MIR4Hunter",
      locale,
      type: "website",
      // Explicito a proposito: al definir "openGraph" aca, Next.js deja de auto-mezclar
      // la imagen generada por app/opengraph-image.tsx (se confirmo en vivo con next build
      // + next start -- sin esto, og:image/twitter:image no aparecian en el HTML final).
      images: ["/opengraph-image"],
    },
    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("description"),
      images: ["/opengraph-image"],
    },
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  return (
    <html
      lang={locale}
      className={`${sora.variable} ${inter.variable} ${jetbrainsMono.variable} ${fraunces.variable} h-full antialiased`}
    >
      <head>
        {/* Evita el parpadeo de tema: aplica el data-theme guardado ANTES del primer
            paint, sin esperar a que React hidrate. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('theme');if(t)document.documentElement.setAttribute('data-theme',t);}catch(e){}",
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-bg text-text font-ui">
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
