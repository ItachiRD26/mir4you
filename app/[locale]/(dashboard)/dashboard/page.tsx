import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import SubscribeModal from "@/app/SubscribeModal";
import { isSubscriptionActive } from "@/lib/access";
import { getCurrentUser } from "@/lib/firebase/session";
import { usersCol, type UserDoc } from "@/lib/firebase/collections";
import { scanListCandidates } from "@/lib/engine/catalogScan";
import { getWemixUsdRate } from "@/lib/priceRate";
import { isNftStillListed } from "@/lib/scraper";
import type { ListCandidate, WatcherConfig } from "@/lib/types";
import { AccountAvatar, CLASS_ACCENT, CLASS_LABELS, ExternalLinkIcon, PowerIcon } from "@/app/shared";
import { AnalyzeIcon, PriceTagIcon, TrendIcon } from "@/app/CategoryIcons";

// Sin esto, Next cacheaba la respuesta entera de la pagina (confirmado en vivo: header
// "x-nextjs-cache: HIT" en requests nuevas) -- una vez que el escaneo de mercado devolvia
// vacio una vez (por el bug del rango $0-$100.000 de arriba, o por competencia con otro
// scraping corriendo a la vez), esa respuesta vacia quedaba pegada para todo el mundo
// hasta reiniciar el server. El resto de las paginas de (dashboard) no lo necesitan
// porque usan fetch de cliente (useEffect) en vez de traer los datos en el Server
// Component como hace esta.
export const dynamic = "force-dynamic";

// Escaneo amplio (sin filtro de precio/nivel/poder) solo para el resumen del mercado --
// no es "el mercado entero" (scanSaleList tiene un tope de paginas por seguridad), es
// una muestra honesta de lo mas reciente. Si la API de MIR4 esta caida, scanSaleList ya
// devuelve un array vacio en vez de tirar error, asi que esta pagina solo necesita
// manejar bien el caso "sin datos" en vez de un try/catch.
//
// PERO: si la API esta lenta (no caida, solo lenta -- confirmado ~8s por pedido el dia
// que xdraco salio de mantenimiento) un fetch en vivo puede paginar 10+ pedidos y tardar
// 30s+ en total, bloqueando el login entero (el usuario queda viendo una pantalla en
// blanco pensando que el login no funciona). Esta pagina no necesita el mercado entero,
// solo una muestra -- un timeout corto que cae a "sin datos" evita que un dato
// decorativo bloquee el login real. Esto ahora casi nunca se activa en la practica (ver
// cambio de abajo), pero se deja como red de seguridad para cuando el cache todavia no
// es confiable (deploy nuevo, cron recien arrancado).
//
// Bug real encontrado 2026-11-20 (reporte del usuario: Overview no mostraba nada): el
// rango de precio de abajo era $0-$100.000, es decir "escaneame TODO xdraco" -- eso
// pagina cientos de veces y jamas entraba en los 6s de margen (ni siquiera sin
// competencia; con el job de catalog-scan corriendo en paralelo, mucho menos). Esta
// pagina solo necesita una MUESTRA reciente para el ticker, no el catalogo entero -- se
// acota el precio a algo realista (cubre la gran mayoria de listados reales) para que
// pagine poco y rapido, y se da un poco mas de margen de tiempo por las dudas.
const MARKET_SNAPSHOT_MAX_PRICE_USD = 500;
const MARKET_SNAPSHOT_TIMEOUT_MS = 10000;

// Cuantos de los mas baratos se verifican contra el marketplace real antes de confiar en
// el "lowest price" -- reporte real del dueño (nov 2026): el ticker mostro $3.18, "es
// imposible", y senalo la causa correcta: el feed de "latest" de xdraco a veces deja un
// rato listados ya vendidos/caidos antes de limpiarlos, y este ticker (a diferencia de
// las busquedas reales) nunca habia verificado nada contra el marketplace. Se verifican
// solo los N mas baratos (los unicos que de verdad se notan si estan mal), no todo el
// pool, para no multiplicar pedidos de red sobre un dato decorativo.
const MARKET_SNAPSHOT_VERIFY_COUNT = 10;
const MARKET_SNAPSHOT_VERIFY_TIMEOUT_MS = 4500;

async function loadMarketSnapshot(): Promise<{ candidates: ListCandidate[]; verifiedCheap: ListCandidate[]; rate: number }> {
  const rate = await getWemixUsdRate(0.26);
  const config: WatcherConfig = {
    levelMin: 1,
    levelMax: 200,
    classIds: [],
    regions: [],
    minPriceUsd: 0,
    maxPriceUsd: MARKET_SNAPSHOT_MAX_PRICE_USD,
    minPowerScore: 0,
    minSlotsUsed: 0,
    itemFilters: [],
    resourceFilters: [],
    cycleMinutes: 0,
    maxDetailPerCycle: 0,
    detailPauseMs: 0,
    wemixFallbackUsd: 0.26,
  };
  // scanListCandidates (ver lib/engine/catalogScan.ts) lee del cache de Firestore que ya
  // alimenta las 4 categorias de busqueda reales -- antes esta pagina era la UNICA que
  // seguia pegandole en vivo a xdraco en cada visita (varios segundos por carga,
  // confirmado via auditoria de performance, nov 2026), a pesar de que el cache ya
  // existia hace rato. Solo cae al fetch en vivo (y al timeout de abajo) si el cache
  // todavia no completo una vuelta entera al catalogo.
  const candidates = await Promise.race([
    scanListCandidates(config, 0, MARKET_SNAPSHOT_MAX_PRICE_USD / rate),
    new Promise<ListCandidate[]>((resolve) => setTimeout(() => resolve([]), MARKET_SNAPSHOT_TIMEOUT_MS)),
  ]).catch(() => [] as ListCandidate[]);

  const cheapestFirst = [...candidates].sort((a, b) => a.priceWemix - b.priceWemix).slice(0, MARKET_SNAPSHOT_VERIFY_COUNT);
  const verifiedCheap = await Promise.race([
    verifyStillListed(cheapestFirst),
    new Promise<ListCandidate[]>((resolve) => setTimeout(() => resolve(cheapestFirst), MARKET_SNAPSHOT_VERIFY_TIMEOUT_MS)),
  ]).catch(() => cheapestFirst);

  return { candidates, verifiedCheap, rate };
}

// Filtra los que la API ya no muestra como disponibles para comprar (vendidos/caidos).
// Si la verificacion de un item falla (red/timeout), isNftStillListed ya devuelve true por
// las dudas (ver su propio comentario) -- no se descarta un posible match por un hiccup.
async function verifyStillListed(items: ListCandidate[]): Promise<ListCandidate[]> {
  const checked = await Promise.all(items.map(async (c) => ({ c, ok: await isNftStillListed(c.nftID) })));
  return checked.filter((x) => x.ok).map((x) => x.c);
}

// Antes insignias PNG generadas con IA (VidoGrid, nov 2026); reemplazadas (mismo mes,
// pedido explicito del dueño: "los iconos del resumen cambialos tambien al estilo
// actual") por el mismo glifo plano + marco cuadrado que ya usa el resto del dashboard
// (DashboardShell.tsx), en vez de quedar como la unica esquina con fotos glossy mientras
// todo el resto del sitio ya paso a iconos de trazo.
const BADGE_ICON = {
  scan: AnalyzeIcon,
  price: PriceTagIcon,
  trend: TrendIcon,
} as const;

function MarketBadge({ badge }: { badge: keyof typeof BADGE_ICON }) {
  const Icon = BADGE_ICON[badge];
  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-bg">
      <Icon className="h-5 w-5" />
    </span>
  );
}

// Un solo panel con 3 columnas separadas por una linea, no 3 cards identicas sueltas --
// se lee como un ticker de mercado (un instrumento), no como el kit generico de cards de
// cualquier SaaS. Panel angular + resplandor (mismo lenguaje "de juego" que ya usan
// landing/login/registro -- pedido explicito del dueño de llevarlo tambien al dashboard,
// que antes se quedaba deliberadamente plano y ahora "se ve feisimo" en comparacion).
function MarketStrip({ cells }: { cells: { badge: keyof typeof BADGE_ICON; label: string; value: string; hint?: string }[] }) {
  return (
    <div className="panel-angular-sm glow-drop-accent grid grid-cols-1 divide-y divide-line border border-line bg-surface sm:grid-cols-3 sm:divide-x sm:divide-y-0">
      {cells.map((cell, i) => (
        <div key={i} className="flex items-center gap-3.5 px-5 py-4">
          <MarketBadge badge={cell.badge} />
          <div className="min-w-0">
            <p className="text-xs text-text-dim">{cell.label}</p>
            <p className="mt-0.5 font-data text-xl text-text tabular leading-tight">{cell.value}</p>
            {cell.hint && <p className="mt-0.5 text-[11px] leading-snug text-text-dim">{cell.hint}</p>}
          </div>
        </div>
      ))}
    </div>
  );
}

export default async function DashboardPage() {
  const user = await getCurrentUser();
  const userDoc = user ? ((await usersCol.doc(user.uid).get()).data() as UserDoc | undefined) : undefined;
  const t = await getTranslations("DashboardOverview");
  const locale = await getLocale();

  const { candidates, verifiedCheap, rate } = await loadMarketSnapshot();
  const prices = candidates.map((c) => c.priceWemix * rate);
  // "Lowest price" sale del pool YA verificado como todavia disponible (ver
  // verifyStillListed) en vez del pool crudo -- evita mostrar un precio de un listado ya
  // vendido/caido que xdraco no limpio a tiempo. Cae al pool crudo si la verificacion no
  // encontro nada (ej. timeout), mejor un numero aproximado que ninguno.
  const verifiedPrices = verifiedCheap.map((c) => c.priceWemix * rate);
  const lowestPrice = verifiedPrices.length > 0 ? Math.min(...verifiedPrices) : prices.length > 0 ? Math.min(...prices) : null;
  const avgPrice = prices.length > 0 ? prices.reduce((a, b) => a + b, 0) / prices.length : null;
  const avgPower =
    candidates.length > 0 ? Math.round(candidates.reduce((a, c) => a + c.powerScore, 0) / candidates.length) : null;
  const latest = candidates.slice(0, 6);

  const subscribed = isSubscriptionActive(userDoc);
  // Pedido del dueño, dic 2026: "que al entrar le muestre que su suscripcion esta
  // caducada para que no piense que fue que le robamos o algo" -- subscriptionStatus YA
  // distingue "none" (nunca se suscribio) de "expired" (tuvo una y vencio, ver
  // expireOverdueSubscriptions en lib/subscriptions.ts), pero antes esta pagina mostraba
  // el mismo texto generico "necesitas suscripcion" para los dos casos. Alguien que SI
  // pago antes necesita el motivo real (los pagos en cripto no se renuevan solos), no el
  // mismo cartel que ve quien nunca pago nada.
  const expired = !subscribed && userDoc?.subscriptionStatus === "expired";
  const expiredDateLabel = userDoc?.subscriptionCurrentPeriodEnd
    ? userDoc.subscriptionCurrentPeriodEnd
        .toDate()
        .toLocaleDateString(locale === "en" ? "en-US" : locale === "pt" ? "pt-BR" : "es-ES")
    : null;

  return (
    <div className="relative overflow-hidden scene-depth">
      <Image
        src="/logo/mark-generated.png"
        alt=""
        width={820}
        height={820}
        aria-hidden
        className="pointer-events-none absolute -right-48 -top-32 -z-10 h-[32rem] w-[32rem] select-none opacity-[0.05] blur-[1px] sm:h-[38rem] sm:w-[38rem]"
      />
      <div className="relative mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-5 py-8 sm:py-10">
        <div>
          <h1 className="font-headline text-3xl tracking-tight text-text">
            {t("greeting")}
            {userDoc?.name ? <span className="text-glow-accent text-accent">, {userDoc.name}</span> : ""}
          </h1>
          <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex w-fit rounded-full border px-2.5 py-1 text-xs ${
                subscribed ? "border-positive bg-positive-soft text-positive" : "border-new bg-new-soft text-new"
              }`}
            >
              {subscribed
                ? t("subscribed")
                : expired
                  ? t("expiredSubscription", { date: expiredDateLabel ?? "" })
                  : t("needsSubscription")}
            </span>
            {!subscribed && (
              <SubscribeModal
                locale={locale}
                label={t("subscribeButton")}
                triggerClassName="glow-cta inline-flex items-center rounded-full border border-accent bg-accent-soft px-3 py-1 text-xs font-semibold text-accent transition hover:bg-accent hover:text-accent-ink"
                showReferralField={!userDoc?.referredByUid}
              />
            )}
          </div>
        </div>

        <div>
          <h2 className="font-display text-base text-text">{t("marketTitle")}</h2>
          <p className="mt-1 text-xs text-text-dim">{t("marketSubtitle")}</p>
          <div className="mt-3">
            <MarketStrip
              cells={[
                {
                  badge: "scan",
                  label: t("marketScanned"),
                  value: candidates.length.toLocaleString("es"),
                  hint: t("marketScannedHint"),
                },
                {
                  badge: "price",
                  label: t("marketLowestPrice"),
                  value: lowestPrice !== null ? `$${lowestPrice.toFixed(2)}` : "—",
                },
                {
                  badge: "trend",
                  label: t("marketAvgPrice"),
                  value: avgPrice !== null ? `$${avgPrice.toFixed(2)}` : "—",
                },
              ]}
            />
          </div>
        </div>

        <section className="panel-angular-md glow-drop-accent border border-line bg-surface">
          <div className="border-b border-line px-5 py-4">
            <h2 className="font-display text-base text-text">{t("latestListedTitle")}</h2>
            {avgPower !== null && (
              <p className="mt-1 text-xs text-text-dim">{t("latestListedHint", { power: avgPower.toLocaleString("es") })}</p>
            )}
          </div>
          {latest.length === 0 ? (
            <div className="flex flex-col items-center gap-3 px-5 py-12 text-center">
              <MarketBadge badge="scan" />
              <p className="max-w-xs text-sm text-text-dim">{t("marketUnavailable")}</p>
            </div>
          ) : (
          <div className="flex flex-col divide-y divide-line">
            {latest.map((c) => {
              const accent = CLASS_ACCENT[c.classId] ?? "#6b7280";
              return (
                <div
                  key={c.id}
                  className="group relative flex items-center gap-3 overflow-hidden px-5 py-3 transition hover:bg-surface-hover"
                >
                  <span
                    className="absolute inset-y-0 left-0 w-0.5 opacity-70 transition group-hover:opacity-100"
                    style={{ background: accent }}
                  />
                  <AccountAvatar clase={c.classId} powerScore={c.powerScore} size={40} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-text">
                      Lv. {c.level} · {CLASS_LABELS[c.classId] ?? c.classId}
                    </p>
                    <p className="flex items-center gap-1 text-[11px] text-text-dim">
                      <PowerIcon />
                      {c.powerScore.toLocaleString("es")}
                    </p>
                  </div>
                  <p className="shrink-0 font-data text-base font-medium text-accent tabular">
                    ${(c.priceWemix * rate).toFixed(2)}
                  </p>
                  {/* Antes toda la fila era un solo <a> hacia xdraco -- pedido explicito
                      del dueño: poder analizarla directo desde aca, sin tener que salir a
                      xdraco primero. /analizar?seq= precarga y dispara el analisis solo
                      (ver useEffect en analizar/page.tsx). */}
                  <Link
                    href={`/analizar?seq=${c.id}`}
                    aria-label={t("analyzeAction")}
                    title={t("analyzeAction")}
                    className="shrink-0 rounded-full border border-line p-1.5 text-text-dim transition hover:border-accent hover:text-accent"
                  >
                    <AnalyzeIcon className="h-3.5 w-3.5" />
                  </Link>
                  <a
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="xdraco"
                    title="xdraco"
                    className="shrink-0 rounded-full border border-line p-1.5 text-text-dim transition hover:border-accent hover:text-accent"
                  >
                    <ExternalLinkIcon className="h-3.5 w-3.5" />
                  </a>
                </div>
              );
            })}
          </div>
        )}
        </section>
      </div>
    </div>
  );
}
