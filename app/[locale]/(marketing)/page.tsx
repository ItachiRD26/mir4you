import type { Metadata } from "next";
import Image from "next/image";
import { ChevronDown, Lock } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { localeUrl, SITE_URL } from "@/lib/siteUrl";
import { siteStatsCol, type SiteStatsDoc } from "@/lib/firebase/collections";
import {
  EquipmentSealIcon,
  FabricationMaterialsSealIcon,
  GrowthMaterialsSealIcon,
  InvocationsSealIcon,
  LegendarySealIcon,
  MagicStonesSealIcon,
  MinersSealIcon,
  PvpSealIcon,
  ResourcesSealIcon,
} from "@/app/MarketingIcons";
import ReferralWelcomeModal from "@/app/ReferralWelcomeModal";

// Retratos reales por clase/grado -- confirmado en vivo contra el CDN de MIR4
// (file.mir4global.com/xdraco-thumb/wallet/wallet_thumb_{clase}_{grado}_0.png devuelve
// 200 para las 7 clases en uncommon/rare/epic/legendary), no son placeholders.
function classThumb(className: string, grade: string) {
  return `https://file.mir4global.com/xdraco-thumb/wallet/wallet_thumb_${className}_${grade}_0.png`;
}

// La primera entrada es la protagonista del hero (la "tarjeta de legajo" grande); el
// resto son la cola compacta de la lista debajo, para seguir transmitiendo que esto
// escanea de forma continua sin volver a una tabla densa de filas iguales.
const HERO_MATCH = {
  price: "$31.40",
  level: "103",
  power: "241,876",
  server: "Asia 011",
  classLabel: "Lancer",
  grade: "Legendaria",
  thumb: classThumb("lancer", "legendary"),
};

const FEED_ITEMS = [
  { price: "$14.20", level: "Lv. 88", power: "182,400", ago: "2m", thumb: classThumb("warrior", "epic") },
  { price: "$8.90", level: "Lv. 76", power: "137,552", ago: "11m", thumb: classThumb("sorcerer", "rare") },
  { price: "$22.00", level: "Lv. 95", power: "191,886", ago: "15m", thumb: classThumb("taoist", "epic") },
];

// Las 9 categorias de busqueda REALES de la app (dic 2026 -- antes esta seccion mostraba
// solo 5 tarjetas curadas, lo que dejaba el titulo "Nine ways to search" sin que fueran
// ciertas nueve, y un hueco visual en la grilla de 3 columnas con una fila de 2). Favoritos
// e Inventario (el catch-all generico que habia antes) se sacan de esta seccion puntual --
// no son categorias de busqueda con su propia pagina en /buscar/*, son otra cosa.
const CATEGORY_KEYS = [
  "equipamiento",
  "pvp",
  "mineros",
  "legendarios",
  "materialesCrecimiento",
  "materialesFabricacion",
  "piedrasMagicas",
  "invocaciones",
  "recursos",
] as const;
const CATEGORY_ICONS: Record<(typeof CATEGORY_KEYS)[number], React.ComponentType<{ className?: string }>> = {
  equipamiento: EquipmentSealIcon,
  pvp: PvpSealIcon,
  mineros: MinersSealIcon,
  legendarios: LegendarySealIcon,
  materialesCrecimiento: GrowthMaterialsSealIcon,
  materialesFabricacion: FabricationMaterialsSealIcon,
  piedrasMagicas: MagicStonesSealIcon,
  invocaciones: InvocationsSealIcon,
  recursos: ResourcesSealIcon,
};
// Ruta real de /buscar/* para cada categoria -- el href de cada tarjeta sigue siendo
// /register (igual que antes de este cambio): un visitante anonimo no puede buscar de
// verdad todavia, asi que todas las tarjetas siguen embudando a crear cuenta primero.

const STEP_KEYS = ["step1", "step2", "step3"] as const;
const STAT_KEYS = ["stat1", "stat2", "stat3"] as const;
const TERM_KEYS = ["term1", "term2", "term3", "term4", "term5", "term6", "term7", "term8"] as const;
const FAQ_KEYS = ["faq1", "faq2", "faq3", "faq4", "faq5"] as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    alternates: {
      canonical: localeUrl("", locale, routing.defaultLocale),
      languages: Object.fromEntries(routing.locales.map((l) => [l, localeUrl("", l, routing.defaultLocale)])),
    },
  };
}

export default async function LandingPage() {
  const t = await getTranslations("Landing");
  const tc = await getTranslations("Cuenta");

  // Numero real (pedido del dueño, dic 2026: "los numeros de busqueda de cuentas debe ser
  // un numero real") -- lo escribe scanFullCatalog (lib/engine/catalogScan.ts) cada vez que
  // corre, la landing solo lo lee. Si el doc todavia no existe (cron nunca corrio, ej. recien
  // en local) se cae a un numero de arranque razonable en vez de mostrar 0/undefined.
  const statsSnap = await siteStatsCol.doc("landing").get();
  const totalListings = (statsSnap.data() as SiteStatsDoc | undefined)?.totalListings ?? 3482;
  const heroStatValue = totalListings.toLocaleString("en-US");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "MIR4Hunter",
    url: SITE_URL,
    description: t("heroSubtitle"),
  };

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ReferralWelcomeModal />
      {/* Hero -- fondo de foto real (la imagen de referencia que mando el dueño para el
          rediseño completo de identidad, nov 2026: ciudad gotica en ruinas, niebla
          nocturna, luz ambar rompiendo entre las nubes, guerreros en silueta) en vez del
          watermark de logo + gradiente sintetico de antes. El degrade de abajo la funde
          con el --bg solido del resto de la pagina, y el velo oscuro encima mantiene el
          texto legible sin taparla del todo -- la foto ES el momento dramatico de esta
          pantalla, el resto se queda plano a proposito.

          Texto/fondo de esta seccion fijos en oscuro SIEMPRE (dark-panel-*, no las
          variables --text/--bg normales) -- bug real encontrado revisando modo claro (nov
          2026): el degrade usaba var(--bg), que en modo claro es blanco, y lavaba la foto
          nocturna a un gris lechoso ilegible. Mismo criterio que ya usaba la tarjeta-
          mockup de abajo ("Panel oscuro fijo, independiente del tema claro/oscuro") --
          una FOTO NOCTURNA no tiene version "modo claro" razonable, asi que toda esta
          franja se queda oscura en los dos temas; recien despues del degrade final a
          var(--bg) el resto de la pagina retoma el tema real. */}
      <div className="relative overflow-hidden">
        <Image
          src="/nueva-identidad.jpg"
          alt=""
          fill
          priority
          aria-hidden
          className="pointer-events-none select-none object-cover object-[center_68%]"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, color-mix(in srgb, var(--dark-panel-bg) 55%, transparent) 0%, color-mix(in srgb, var(--dark-panel-bg) 85%, transparent) 55%, var(--dark-panel-bg) 85%, var(--bg) 100%)",
          }}
          aria-hidden
        />
        <section className="relative z-10 mx-auto max-w-6xl px-5 pb-16 pt-14 sm:pt-20">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.05fr_1fr]">
            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-accent">
                <span className="h-3 w-0.5 bg-accent" aria-hidden />
                {t("eyebrow")}
              </div>
              <h1 className="mt-4 font-headline text-4xl leading-[1.05] tracking-tight text-dark-panel-text sm:text-5xl lg:text-6xl">
                {t("heroTitleLine1")}
                <br />
                <span className="text-glow-accent text-accent">{t("heroTitleLine2")}</span>
              </h1>
              <p className="mt-5 max-w-md text-dark-panel-text-dim">{t("heroSubtitle")}</p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/register"
                  className="glow-cta rounded-full bg-accent px-6 py-3 font-medium text-accent-ink transition hover:opacity-90"
                >
                  {t("ctaRegister")}
                </Link>
                <a
                  href="#features"
                  className="rounded-full border border-dark-panel-line px-6 py-3 font-medium text-dark-panel-text transition hover:border-dark-panel-text"
                >
                  {t("ctaSecondary")}
                </a>
              </div>
              <p className="mt-3 text-sm text-dark-panel-text-dim">{t("ctaFreeNote")}</p>

            {/* Delta concreto en vez de metrica de vanidad -- el producto es nuevo, no
                hay "10,000+ usuarios" que mostrar honestamente, pero si hay un numero
                real sobre lo que hace: cuanto revisa y que tan rapido avisa. */}
            <div className="mt-9 flex items-center gap-8 border-t border-dark-panel-line pt-6">
              <div>
                <p className="font-data text-2xl text-dark-panel-text tabular">{heroStatValue}</p>
                <p className="mt-0.5 max-w-[14rem] text-xs text-dark-panel-text-dim">{t("heroStatLabel")}</p>
              </div>
              <div className="h-9 w-px bg-dark-panel-line" aria-hidden />
              <div>
                <p className="font-data text-2xl text-dark-panel-text tabular">{t("heroStatLatencyValue")}</p>
                <p className="mt-0.5 max-w-[14rem] text-xs text-dark-panel-text-dim">{t("heroStatLatencyLabel")}</p>
              </div>
            </div>
          </div>

          {/* Ancla visual del hero: una tarjeta de cuenta real-feeling, tratada como un
              legajo de tasacion (jade + oro de "legendary" para el precio) en vez de un
              mockup generico. Panel oscuro fijo, independiente del tema claro/oscuro del
              resto del sitio -- es una ventana a la herramienta real. */}
          <div className="relative">
            <div className="ledger-settle panel-angular-lg glow-drop-accent overflow-hidden border border-dark-panel-line bg-dark-panel-bg">
              <div className="scan-sweep" aria-hidden />
              <div className="relative flex items-center justify-between border-b border-dark-panel-line px-5 py-3.5">
                <span className="flex items-center gap-2 text-xs font-medium text-accent">
                  <span className="status-dot--active h-1.5 w-1.5 rounded-full bg-accent" />
                  {t("scanning")}
                </span>
                <span className="font-data text-xs text-dark-panel-text-dim">{t("live")}</span>
              </div>

              {/* Tarjeta principal -- el "legajo" */}
              <div className="relative px-5 py-5">
                <div className="flex items-start gap-4">
                  <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
                    <div
                      className="absolute h-12 w-12 rounded-md border border-legendary/60"
                      style={{ transform: "rotate(45deg)" }}
                    />
                    <Image
                      src={HERO_MATCH.thumb}
                      alt=""
                      width={40}
                      height={40}
                      unoptimized
                      className="relative h-10 w-10 rounded-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-headline text-lg text-dark-panel-text">
                        {t("mockup.level")} {HERO_MATCH.level} · {HERO_MATCH.classLabel}
                      </p>
                      <span className="rounded border border-legendary/50 bg-legendary-soft px-1.5 py-0.5 text-[10px] font-medium text-legendary">
                        {HERO_MATCH.grade}
                      </span>
                    </div>
                    <p className="mt-0.5 font-data text-xs text-dark-panel-text-dim">{HERO_MATCH.server}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-data text-2xl text-legendary tabular">{HERO_MATCH.price}</p>
                    <p className="font-data text-[11px] text-dark-panel-text-dim tabular">
                      {t("mockup.power")} {HERO_MATCH.power}
                    </p>
                  </div>
                </div>
              </div>

              {/* Cola compacta -- sigue transmitiendo escaneo continuo sin repetir la
                  misma jerarquia visual que la tarjeta principal */}
              <div className="relative border-t border-dark-panel-line px-5 py-3">
                <p className="text-[11px] text-dark-panel-text-dim">{t("moreMatches")}</p>
                <ul className="mt-2 divide-y divide-dark-panel-line">
                  {FEED_ITEMS.map((item) => (
                    <li key={item.price} className="flex items-center gap-3 py-2 text-xs">
                      <Image
                        src={item.thumb}
                        alt=""
                        width={22}
                        height={22}
                        unoptimized
                        className="h-[22px] w-[22px] shrink-0 rounded-full border border-dark-panel-line object-cover"
                      />
                      <span className="w-14 font-data text-dark-panel-text-dim tabular">{item.level}</span>
                      <span className="flex-1 font-data text-dark-panel-text-dim tabular">{item.power}</span>
                      <span className="font-data text-dark-panel-text tabular">{item.price}</span>
                      <span className="w-6 text-right font-data text-[10px] text-dark-panel-text-dim">{item.ago}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="ledger-settle panel-angular-sm absolute -bottom-5 right-4 flex items-center gap-2 border border-dark-panel-line bg-dark-panel-bg px-4 py-3 shadow-lg sm:right-8">
              <span className="h-2 w-2 shrink-0 rounded-full bg-accent" />
              <div className="text-xs">
                <p className="font-medium text-dark-panel-text">{t("newMatch")}</p>
                <p className="font-data text-dark-panel-text-dim">
                  {t("mockup.level")} {HERO_MATCH.level} · {HERO_MATCH.power} · {HERO_MATCH.price}
                </p>
              </div>
            </div>
          </div>
        </div>
        </section>
      </div>

      {/* Tira de estadisticas -- hechos del producto, no prueba social inventada */}
      <section className="mx-auto max-w-6xl px-5 py-10">
        <div className="grid grid-cols-1 gap-6 border-y border-line py-8 sm:grid-cols-3">
          {STAT_KEYS.map((key) => (
            <div key={key}>
              <p className="font-headline text-3xl text-text">{t(`${key}Value`)}</p>
              <p className="mt-1 text-sm text-text-dim">{t(`${key}Label`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Categorias */}
      <section id="features" className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="font-headline text-2xl tracking-tight text-text sm:text-3xl">{t("categoriesTitle")}</h2>
        <p className="mt-2 max-w-xl text-sm text-text-dim">{t("categoriesSubtitle")}</p>
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORY_KEYS.map((key) => {
            const Icon = CATEGORY_ICONS[key];
            return (
              <Link
                key={key}
                href="/register"
                className="group panel-angular-sm flex flex-col gap-3 border border-line bg-surface px-6 py-6 transition hover:border-accent/40 hover:glow-drop-accent"
              >
                <Icon className="h-9 w-9 text-accent" />
                <h3 className="font-headline text-lg text-text">{t(`cat.${key}.label`)}</h3>
                <p className="text-sm text-text-dim">{t(`cat.${key}.description`)}</p>
                <span className="mt-1 flex items-center gap-1.5 text-xs font-medium text-accent opacity-0 transition group-hover:opacity-100">
                  {t(`cat.${key}.readout`)}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Vocabulario del juego -- ancla la herramienta en MIR4 especificamente, en vez
          de un dashboard de filtros generico. Cada termino se muestra con un candado
          (idea tomada de mir4collection.com, dic 2026 -- "filtros premium visibles pero
          bloqueados" -- a un visitante sin cuenta le mostramos la profundidad real de
          filtros que tiene la herramienta en vez de solo describirla) -- no bloquea nada
          de verdad aca (es la landing, nadie esta logueado), es la version "escaparate"
          del mismo candado que ya ven los usuarios sin suscripcion en las paginas de
          busqueda reales (ver needsPremiumButton en RichCategorySearch.tsx/buscar/*). */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="panel-angular-sm border border-line bg-surface px-6 py-10 sm:px-10">
          <h2 className="max-w-lg font-headline text-2xl tracking-tight text-text sm:text-3xl">{t("vernacularTitle")}</h2>
          <p className="mt-2 max-w-lg text-sm text-text-dim">{t("vernacularSubtitle")}</p>
          <div className="mt-7 flex flex-wrap gap-2.5">
            {TERM_KEYS.map((key) => (
              <span
                key={key}
                className="flex items-center gap-1.5 rounded-full border border-legendary/40 bg-legendary-soft px-3.5 py-1.5 font-data text-sm text-legendary"
              >
                <Lock className="h-3 w-3 shrink-0 opacity-70" strokeWidth={2} />
                {t(key)}
              </span>
            ))}
          </div>
          <Link
            href="/register"
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
          >
            <Lock className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
            {t("unlockHint")}
          </Link>
        </div>
      </section>

      {/* Como funciona -- es una secuencia real de 3 pasos, la numeracion esta
          justificada (no es un adorno), asi que se mantiene */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="max-w-lg font-headline text-2xl tracking-tight text-text sm:text-3xl">{t("howItWorksTitle")}</h2>
        <div className="relative mt-10 grid grid-cols-1 gap-8 sm:grid-cols-3">
          <div className="absolute top-[0.9rem] left-0 right-0 hidden h-px bg-line sm:block" aria-hidden />
          {STEP_KEYS.map((key, i) => (
            <div key={key} className="relative">
              <span className="relative inline-flex h-8 w-8 items-center justify-center rounded-full border border-accent bg-bg font-data text-sm text-accent">
                {i + 1}
              </span>
              <h3 className="mt-3 font-headline text-lg text-text">{t(`${key}Title`)}</h3>
              <p className="mt-1.5 text-sm text-text-dim">{t(`${key}Body`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Precio -- un solo plan (1 dic 2026, pedido del dueño), mismo contenido que
          /cuenta (namespace Cuenta reusado aca para no duplicar los strings x 3 idiomas).
          La tarjeta es informativa (sin boton propio); la accion real sigue siendo un
          solo CTA de registro debajo, como ya era. */}
      <section id="pricing" className="mx-auto max-w-6xl px-5 pb-20">
        <div className="panel-angular-lg glow-drop-accent bg-dark-panel-bg px-6 py-10 text-center sm:px-10">
          <div className="mx-auto max-w-md">
            <h2 className="font-headline text-2xl tracking-tight text-dark-panel-text sm:text-3xl">{t("pricingTitle")}</h2>
            <p className="mt-2 text-sm text-dark-panel-text-dim">{t("pricingSubtitle")}</p>
          </div>

          <div className="mx-auto mt-7 max-w-xs border-t border-dark-panel-line pt-7">
            {/* Des-escalado (dic 2026, pedido del dueño: "el amarillo que tiene destaca
                demasiado") -- mismo criterio que PlanCard.tsx (border-line/bg-surface en
                vez de border-accent/bg-accent-soft/glow-drop-accent), con los tokens
                dark-panel-* porque esta franja se queda oscura siempre, sin importar el
                tema del sitio. */}
            <div className="panel-angular-sm flex h-full flex-col border border-dark-panel-line bg-dark-panel-surface px-5 py-5 text-left">
              <h3 className="font-headline text-base tracking-tight text-dark-panel-text">{tc("monthlyName")}</h3>
              <p className="mt-1 text-xs text-dark-panel-text-dim">{tc("monthlyTagline")}</p>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="font-data text-2xl text-legendary tabular">{tc("monthlyPrice")}</span>
                <span className="text-xs text-dark-panel-text-dim">{tc("monthlyPeriod")}</span>
              </div>
              <ul className="mt-4 flex flex-1 flex-col gap-1.5 border-t border-dark-panel-line pt-4 text-xs text-dark-panel-text-dim">
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                  {tc("monthlyFeature1")}
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                  {tc("monthlyFeature2")}
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                  {tc("monthlyFeature3")}
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-4 border-t border-dark-panel-line pt-6">
            <Link
              href="/register"
              className="glow-cta inline-flex rounded-full bg-accent px-6 py-3 font-medium text-accent-ink transition hover:opacity-90"
            >
              {t("ctaStart")}
            </Link>
          </div>
        </div>
      </section>

      {/* Programa de referidos -- pedido del dueño, dic 2026: "necesitamos informacion
          sobre eso en la landing page". Cualquier usuario puede generar su propio link
          self-service desde Cuenta (ver becomeAffiliateAction en cuenta/actions.ts) -- ya
          no es algo que solo el dueño habilita a mano, asi que tiene sentido venderlo aca
          como un beneficio mas de crear una cuenta, no solo para "influencers". */}
      <section id="referidos" className="mx-auto max-w-6xl px-5 pb-20">
        <h2 className="max-w-lg font-headline text-2xl tracking-tight text-text sm:text-3xl">{t("referralsTitle")}</h2>
        <p className="mt-2 max-w-lg text-sm text-text-dim">{t("referralsSubtitle")}</p>
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="panel-angular-sm border border-line bg-surface px-6 py-6">
            <p className="font-data text-3xl text-accent tabular">20%</p>
            <h3 className="mt-2 font-headline text-lg text-text">{t("referralsInviteeTitle")}</h3>
            <p className="mt-1.5 text-sm text-text-dim">{t("referralsInviteeBody")}</p>
          </div>
          <div className="panel-angular-sm border border-line bg-surface px-6 py-6">
            <p className="font-data text-3xl text-accent tabular">15%</p>
            <h3 className="mt-2 font-headline text-lg text-text">{t("referralsInviterTitle")}</h3>
            <p className="mt-1.5 text-sm text-text-dim">{t("referralsInviterBody")}</p>
          </div>
        </div>
        <div className="mt-7 flex flex-wrap items-center gap-4">
          <Link
            href="/register"
            className="glow-cta inline-flex rounded-full bg-accent px-6 py-3 font-medium text-accent-ink transition hover:opacity-90"
          >
            {t("referralsCta")}
          </Link>
          <p className="text-sm text-text-dim">{t("referralsHint")}</p>
        </div>
      </section>

      {/* Preguntas frecuentes -- responde las objeciones justo despues del precio
          (pedido del dueño, dic 2026, inspirado en el FAQ de mir4collection.com: "que
          responda que desbloquea"). <details>/<summary> nativos en vez de un acordeon a
          JS -- no hace falta useState para esto, y la pagina se queda 100% Server
          Component. */}
      <section className="mx-auto max-w-6xl px-5 pb-20">
        <h2 className="font-headline text-2xl tracking-tight text-text sm:text-3xl">{t("faqTitle")}</h2>
        <div className="mt-8 divide-y divide-line border-y border-line">
          {FAQ_KEYS.map((key) => (
            <details key={key} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-headline text-base text-text marker:content-none [&::-webkit-details-marker]:hidden">
                {t(`${key}Q`)}
                <ChevronDown className="h-4 w-4 shrink-0 text-text-dim transition group-open:rotate-180" strokeWidth={2} />
              </summary>
              <p className="mt-2.5 max-w-2xl text-sm text-text-dim">{t(`${key}A`)}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
