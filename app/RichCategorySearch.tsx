"use client";

import { Gem, Ticket } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ItemPresetCategory } from "@/lib/presets";
import type { GearPiece, ItemFilter, Match, MatchItem, WatcherConfig } from "@/lib/types";
import { RarityTile } from "@/app/RarityTile";
import {
  AccountAvatar,
  ArrowRightIcon,
  CLASS_LABELS,
  CategoryTypeIcon,
  ChevronDownIcon,
  ClockIcon,
  CloseIcon,
  CompactMatchRow,
  ExternalLinkIcon,
  GRADE_STYLES,
  GridViewIcon,
  IconGridTile,
  ItemSlot,
  ListViewIcon,
  LockIcon,
  PowerIcon,
  PrimaryFilterFrame,
  RESOURCE_LABELS,
  ResetIcon,
  SearchIcon,
  SlidersIcon,
  StopIcon,
  UsersIcon,
  timeAgo,
} from "@/app/shared";
import { Link } from "@/i18n/navigation";
import { LevelRankIcon, ResourcesNavIcon } from "@/app/CategoryIcons";
import { RESOURCE_ICON } from "@/app/ResourceIcons";
import FavoriteButton from "@/app/FavoriteButton";
import ResultsList from "@/app/ResultsList";
import { useSubscribed } from "@/app/SubscriptionContext";
import { DualRangeSlider, SingleRangeSlider } from "@/app/RangeSlider";
import { formatQuantity } from "@/app/QuantityPicker";

type SortKey = "newest" | "price-asc" | "price-desc" | "power-desc" | "level-desc";
type ViewMode = "list" | "grid";

// Icono puntual (en vez del icono generico de categoria, CategoryTypeIcon) para presets
// cuyo icono real esta confirmado roto en el CDN de xdraco/mir4global (404 en vivo, dic
// 2026 -- pedido del dueño: "los que no tienen img ponele mejor icono"). No es un
// reemplazo de CategoryTypeIcon en general (eso son cientos de presets que SI tienen
// imagen real y nunca llegan a mostrar este fallback) -- solo estos 3 casos puntuales,
// confirmados sin imagen real disponible (ver lib/itemImages.ts).
const PRESET_ICON_OVERRIDES: Record<string, typeof Gem> = {
  "ancient-treasure-enhancement-stone": Gem,
  "arena-ticket": Ticket,
  "competitive-raid-ticket": Ticket,
};

function presetFallbackIcon(presetId: string, category: string, className: string) {
  const Override = PRESET_ICON_OVERRIDES[presetId];
  if (Override) return <Override className={className} strokeWidth={1.6} />;
  return <CategoryTypeIcon category={category} className={className} />;
}

// jobCategory (string) -> clave bajo DashboardLayout.nav -- ver comentario de tNav mas
// abajo.
const CATEGORY_NAV_KEY: Record<string, string> = {
  "materials-fabrication": "materialesFabricacion",
  "materials-growth": "materialesCrecimiento",
  equipment: "equipamiento",
  "magic-stones": "piedrasMagicas",
  sundry: "invocaciones",
  resources: "recursos",
};

type FilterFields = Pick<
  WatcherConfig,
  | "levelMin"
  | "levelMax"
  | "classIds"
  | "regions"
  | "minPriceUsd"
  | "maxPriceUsd"
  | "minPowerScore"
  | "minSlotsUsed"
  | "itemFilters"
  | "resourceFilters"
>;

interface ItemPresetInfo {
  id: string;
  label: string;
  description: string;
  category: ItemPresetCategory;
  gradeable: boolean;
  gradeCap: string | null;
  subcategory: string | null;
  images: Record<string, string> | null;
}

// Distancia de edicion (Levenshtein) clasica, DP iterativa -- strings cortos (nombres de
// preset), no hace falta nada mas elaborado.
function levenshtein(a: string, b: string): number {
  const dp: number[][] = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[a.length][b.length];
}

// Fallback para errores de tipeo comunes (ej. el usuario escribio "escencia" buscando
// "esencia" -- un error clasico en español, nunca va a matchear con un .includes()
// literal). Solo corre si la busqueda exacta no encontro nada (ver presetMatchesSearch),
// asi que no cambia el comportamiento de una busqueda que ya funcionaba.
function fuzzyIncludes(text: string, term: string): boolean {
  if (term.length < 4) return false; // termino muy corto: la distancia de edicion no es confiable
  const words = text.split(/[^a-z0-9áéíóúñ]+/i).filter((w) => w.length >= 3);
  const maxDistance = term.length <= 5 ? 1 : term.length <= 9 ? 2 : 3;
  return words.some((w) => Math.abs(w.length - term.length) <= maxDistance && levenshtein(w, term) <= maxDistance);
}

function presetMatchesSearch(p: Pick<ItemPresetInfo, "label" | "description">, term: string): boolean {
  const label = p.label.toLowerCase();
  const description = p.description.toLowerCase();
  if (label.includes(term) || description.includes(term)) return true;
  return fuzzyIncludes(label, term) || fuzzyIncludes(description, term);
}

interface GradeOption {
  code: string;
  label: string;
}
interface ResourceOption {
  code: string;
  label: string;
}
interface ClassOption {
  code: number;
  label: string;
}
interface RegionOption {
  code: string;
  label: string;
}

interface RecentJob {
  jobId: string;
  status: "running" | "done" | "cancelled";
  checkedCount: number;
  candidatesFound: number;
  matchesCount: number;
  criteria: { minPriceUsd: number; maxPriceUsd: number; itemFilters?: ItemFilter[] };
  createdAt: number;
}

// Lo que de verdad distingue una busqueda de otra es QUE se busco, no el rango de precio
// (el usuario suele retocar el precio varias veces seguidas con los mismos objetos
// marcados) -- junta las etiquetas de los primeros presets elegidos para usar como
// identidad de la fila en "Busquedas recientes".
function recentJobLabel(filters: ItemFilter[] | undefined, presets: ItemPresetInfo[], fallback: string): string {
  if (!filters || filters.length === 0) return fallback;
  const labels = filters.map((f) => presets.find((p) => p.id === f.presetId)?.label ?? f.presetId);
  if (labels.length <= 2) return labels.join(", ");
  return `${labels.slice(0, 2).join(", ")} +${labels.length - 2}`;
}

function RecentJobRow({
  job,
  presets,
  t,
  onSelect,
}: {
  job: RecentJob;
  presets: ItemPresetInfo[];
  t: ReturnType<typeof useTranslations>;
  onSelect: (jobId: string) => void;
}) {
  const label = recentJobLabel(job.criteria.itemFilters, presets, t("anyItem"));
  const dotClass =
    job.status === "running" ? "status-dot--active bg-accent" : job.matchesCount > 0 ? "bg-positive" : "bg-text-dim";
  return (
    <button
      type="button"
      onClick={() => onSelect(job.jobId)}
      className="flex items-center gap-3 rounded-lg px-2.5 py-2 text-left transition hover:bg-surface-hover"
    >
      <span className={`h-2 w-2 shrink-0 rounded-full ${dotClass}`} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs text-text">{label}</p>
        <p className="mt-0.5 truncate text-[11px] text-text-dim">
          ${job.criteria.minPriceUsd} - ${job.criteria.maxPriceUsd} · {timeAgo(t, new Date(job.createdAt).toISOString())}
        </p>
      </div>
      <span
        className={`shrink-0 text-xs ${
          job.status === "running" ? "text-accent" : job.matchesCount > 0 ? "text-positive" : "text-text-dim"
        }`}
      >
        {job.status === "running"
          ? t("recentSearchRunning", { checked: job.checkedCount, total: job.candidatesFound })
          : t("recentSearchMatches", { count: job.matchesCount })}
      </span>
    </button>
  );
}

// Grilla de checkboxes (clase/servidor) -- misma distribucion que la version original
// (fila de opciones siempre visible, sin overlay), pero cada opcion ahora es un checkbox
// real en vez de un pill de borde. Pedido explicito del dueño, nov 2026: primero probo un
// dropdown tipo <select> (dos vueltas atras) y lo rechazo de taco ("esta malisimo... el
// scrollbar nativo se veia horrible, el ancho completo era exagerado para una lista
// corta") -- "dejar la distribucion anterior pero... que sean selection boxes" significa
// esto: grilla plana de siempre + checkbox real por opcion, sin dropdown/overlay de
// ningun tipo.
function ClassServerCheckGrid<T extends string | number>({
  label,
  options,
  isActive,
  onToggle,
}: {
  label: string;
  options: { code: T; label: string }[];
  isActive: (code: T) => boolean;
  onToggle: (code: T) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[11px] font-medium text-text-dim">{label}</span>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const active = isActive(opt.code);
          return (
            <button
              key={String(opt.code)}
              type="button"
              onClick={() => onToggle(opt.code)}
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-sm transition ${
                active ? "border-accent bg-accent-soft text-accent" : "border-line text-text-dim hover:border-accent hover:text-accent"
              }`}
            >
              <span
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
                  active ? "border-accent bg-accent" : "border-current"
                }`}
              >
                {active && (
                  <svg width="9" height="9" viewBox="0 0 10 10" fill="none">
                    <path
                      d="M1.5 5l2.5 2.5L8.5 2.5"
                      stroke="var(--accent-ink)"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </span>
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function StatCell({ icon, label, value }: { icon?: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex flex-col items-start gap-0.5">
      <span className="flex items-center gap-1 text-[11px] text-text-dim">
        {icon}
        {label}
      </span>
      <span className="font-data text-text tabular">{value}</span>
    </div>
  );
}

function MatchDetail({ m, t }: { m: Match; t: ReturnType<typeof useTranslations> }) {
  const gear: GearPiece[] = m.equipo ?? [];
  const items: MatchItem[] = m.objetos ?? [];
  return (
    <div className="flex flex-col gap-3">
      {gear.length > 0 && (
        <div className="flex items-start gap-2">
          <span className="shrink-0 pt-1.5 text-xs text-text-dim">{t("gear")}</span>
          <div className="flex flex-wrap gap-1.5">
            {gear.map((g, i) => (
              <ItemSlot key={`${m.id}-gear-${i}`} iconUrl={g.icono} label={g.nombre} grade={g.grado} />
            ))}
          </div>
        </div>
      )}
      {items.length > 0 && (
        <div className="flex flex-wrap items-start gap-2">
          <span className="shrink-0 pt-1 text-xs text-text-dim">{t("items")}</span>
          <div className="flex flex-wrap gap-1.5">
            {items.map((it, i) => {
              const chipStyle = GRADE_STYLES[it.grado]?.active ?? "border-line bg-bg text-text-dim";
              return (
                <span
                  key={`${m.id}-item-${i}`}
                  title={it.nombre}
                  className={`flex items-center gap-1.5 rounded-full border px-2 py-1 ${chipStyle}`}
                >
                  <Image src={it.icono} alt={it.nombre} width={18} height={18} unoptimized className="h-4.5 w-4.5 object-contain" />
                  <span className="font-data text-xs tabular">{it.cantidad.toLocaleString("es")}</span>
                </span>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function MatchCard({
  m,
  variant,
  expanded,
  onToggle,
  t,
}: {
  m: Match;
  variant: ViewMode;
  expanded: boolean;
  onToggle: () => void;
  t: ReturnType<typeof useTranslations>;
}) {
  const gear: GearPiece[] = m.equipo ?? [];
  const items: MatchItem[] = m.objetos ?? [];
  const hasDetail = gear.length > 0 || items.length > 0;
  const visibleGear = gear.slice(0, variant === "grid" ? 5 : 4);
  const restCount = gear.length - visibleGear.length;
  const classLabel = CLASS_LABELS[m.clase] ?? m.clase;

  const visibleItems = items.slice(0, variant === "grid" ? 4 : 6);
  const itemRestCount = items.length - visibleItems.length;

  const itemsPreview = items.length > 0 && (
    <div className="flex flex-wrap items-center gap-1.5">
      {visibleItems.map((it, i) => (
        <div key={`${m.id}-itembox-${i}`} className="h-11 w-11 shrink-0">
          <IconGridTile iconUrl={it.icono} label={it.nombre} grade={it.grado} quantity={it.cantidad} />
        </div>
      ))}
      {itemRestCount > 0 && (
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border-2 border-line bg-surface text-xs text-text-dim">
          +{itemRestCount}
        </div>
      )}
    </div>
  );

  const gearPreview = gear.length > 0 && (
    <div className="flex flex-wrap items-center gap-1.5">
      {visibleGear.map((g, i) => (
        <ItemSlot key={`${m.id}-preview-${i}`} iconUrl={g.icono} label={g.nombre} grade={g.grado} />
      ))}
      {restCount > 0 && (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-line bg-surface text-xs text-text-dim">
          +{restCount}
        </span>
      )}
    </div>
  );

  const matchPreview = items.length > 0 ? itemsPreview : gearPreview;

  const priceBlock = (
    <div>
      <p className="font-data text-lg text-accent tabular">${m.precio_usd.toFixed(2)}</p>
      <p className="mt-0.5 flex items-center gap-1 text-[11px] text-text-dim">
        <ClockIcon />
        {timeAgo(t, m.fecha_encontrado)}
      </p>
    </div>
  );

  if (variant === "grid") {
    return (
      <div
        onClick={() => hasDetail && onToggle()}
        className={`flex flex-col gap-3 rounded-xl border border-line bg-bg p-4 transition hover:border-accent/50 ${hasDetail ? "cursor-pointer" : ""}`}
      >
        <div className="flex items-center gap-3">
          <AccountAvatar clase={m.clase} powerScore={m.poder} size={52} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-text">
              {t("levelAbbrev")} {m.nivel} · {classLabel}
            </p>
            <p className="truncate text-xs text-text-dim">{m.servidor || "—"}</p>
          </div>
          <div onClick={(e) => e.stopPropagation()}>
            <FavoriteButton listingSeq={m.id} url={m.url} nivel={m.nivel} clase={m.clase} servidor={m.servidor} precioUsd={m.precio_usd} />
          </div>
        </div>
        {matchPreview}
        <div className="grid grid-cols-2 gap-2 border-t border-line pt-3">
          <StatCell icon={<PowerIcon />} label={t("powerLabel")} value={m.poder.toLocaleString("es")} />
          <StatCell label={t("colObjects")} value={String(m.cantidad_cajas)} />
        </div>
        <div className="flex items-center justify-between border-t border-line pt-3">
          {priceBlock}
          <a
            href={m.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-1.5 rounded-lg border border-accent bg-accent-soft px-3 py-1.5 text-xs font-medium text-accent transition hover:bg-accent hover:text-accent-ink"
          >
            {t("viewAccount")}
            <ExternalLinkIcon />
          </a>
        </div>
        {expanded && hasDetail && (
          <div className="border-t border-line pt-3" onClick={(e) => e.stopPropagation()}>
            <MatchDetail m={m} t={t} />
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      onClick={() => hasDetail && onToggle()}
      className={`flex flex-col gap-3 rounded-xl border border-line bg-bg p-3.5 transition hover:border-accent/50 sm:flex-row sm:items-center ${hasDetail ? "cursor-pointer" : ""}`}
    >
      <AccountAvatar clase={m.clase} powerScore={m.poder} size={60} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-text">
          {t("levelAbbrev")} {m.nivel} · {classLabel}
        </p>
        <p className="text-xs text-text-dim">{m.servidor || "—"}</p>
        {matchPreview && <div className="mt-2">{matchPreview}</div>}
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-5">
        <StatCell icon={<PowerIcon />} label={t("powerLabel")} value={m.poder.toLocaleString("es")} />
        <StatCell label={t("colSlots")} value={String(m.slots_usados || "—")} />
        <StatCell label={t("colObjects")} value={String(m.cantidad_cajas)} />
        {m.recurso?.map((r) => (
          <StatCell key={r.tipo} label={RESOURCE_LABELS[r.tipo] ?? r.tipo} value={r.cantidad.toLocaleString("es")} />
        ))}
      </div>
      <div className="flex shrink-0 items-center gap-4 sm:border-l sm:border-line sm:pl-4">
        {priceBlock}
        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
          <FavoriteButton listingSeq={m.id} url={m.url} nivel={m.nivel} clase={m.clase} servidor={m.servidor} precioUsd={m.precio_usd} />
          <a
            href={m.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-lg border border-accent bg-accent-soft px-3 py-1.5 text-xs font-medium text-accent transition hover:bg-accent hover:text-accent-ink"
          >
            {t("viewAccount")}
            <ExternalLinkIcon />
          </a>
        </div>
      </div>
      {expanded && hasDetail && (
        <div className="w-full border-t border-line pt-3 sm:basis-full" onClick={(e) => e.stopPropagation()}>
          <MatchDetail m={m} t={t} />
        </div>
      )}
    </div>
  );
}

export default function RichCategorySearch({
  categories,
  subcategoryAllowlist,
  jobCategory,
  defaultItemFilters,
  itemsSectionTitle,
  itemsSectionHint,
  showResourceFilter = false,
  resourceSectionTitle,
  resourceSectionHint,
}: {
  // Que categorias de preset muestra el picker de esta pagina -- "materials" para
  // Materiales de Fabricacion/Crecimiento (separadas por subcategoryAllowlist, ver
  // abajo), "equipment" sola para Equipamiento, "magic-stones" sola para Piedras
  // Magicas, ["summons","boxes","other"] para Invocaciones y Otros. [] (vacio) para la
  // pagina de Recursos, que no tiene picker de items -- ver showResourceFilter.
  categories: ItemPresetCategory[];
  // Solo "materials" trae subcategory (ver lib/presets.ts) -- Materiales de Fabricacion
  // y Materiales de Crecimiento son la MISMA categoria de preset, separadas en 2
  // paginas propias (pedido explicito del dueño, nov 2026: "porque no mejor les
  // hacemos sus propias secciones... mas libertad creativa para cada seccion") filtrando
  // aca por subcategory en vez de por categoria. undefined = sin filtrar (el resto de
  // las paginas, que ya son una categoria completa cada una).
  subcategoryAllowlist?: string[];
  // Separa las "busquedas recientes" de cada pagina entre si (mismo backend de siempre,
  // solo cambia el campo category del doc guardado en Firestore).
  jobCategory: string;
  defaultItemFilters: ItemFilter[];
  // Solo hacen falta cuando categories no esta vacio (la pagina tiene picker de items).
  itemsSectionTitle?: string;
  itemsSectionHint?: string;
  // Pagina de Recursos (unica que lo pasa en true): el filtro de recurso de cuenta pasa
  // de vivir colapsado en "+ Mas filtros" a ser EL filtro principal de su propia pagina
  // (pedido explicito del dueño, nov 2026: "quita el more filtre donde sale recursos y
  // vuelve recursos una seccion independiente") -- mismo tratamiento elevado
  // (PrimaryFilterFrame) que el picker de items en las otras paginas, siempre activo (no
  // hace falta un switch de on/off: visitar esta pagina YA implica que se quiere filtrar
  // por recurso).
  showResourceFilter?: boolean;
  resourceSectionTitle?: string;
  resourceSectionHint?: string;
}) {
  const t = useTranslations("BuscarGeneral");
  const tp = useTranslations("Presets");
  // Solo para el nombre default de una alerta guardada (ver saveAlert) -- RichCategorySearch
  // nunca muestra un <h1> propio (el nombre de la pagina ya se ve resaltado en el sidebar),
  // asi que el nombre mas humano que existe para cada categoria es su label de navegacion.
  const tNav = useTranslations("DashboardLayout");
  const subscribed = useSubscribed();
  const defaultFields = useMemo<FilterFields>(
    () => ({
      levelMin: 1,
      levelMax: 200,
      classIds: [],
      regions: [],
      // Default abierto (sin recorte artificial de precio) -- pedido explicito del
      // dueño, nov 2026: "por defecto que aparezcan asi con esos valores" viendo el
      // slider con $0-$500 (antes el default era $9-$20).
      minPriceUsd: 0,
      maxPriceUsd: 500,
      minPowerScore: 0,
      minSlotsUsed: 0,
      itemFilters: defaultItemFilters,
      resourceFilters: showResourceFilter ? [{ type: "speedups", min: 1000000 }] : [],
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const [fields, setFields] = useState<FilterFields>(defaultFields);
  const [presets, setPresets] = useState<ItemPresetInfo[]>([]);
  const [grades, setGrades] = useState<GradeOption[]>([]);
  const [tiers, setTiers] = useState<GradeOption[]>([]);
  const [resources, setResources] = useState<ResourceOption[]>([]);
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [regions, setRegions] = useState<RegionOption[]>([]);
  // String generico, no ItemPresetCategory: cuando la pagina tiene una sola categoria
  // pero esos presets usan subcategory (Materiales, ver mas abajo), el acordeon se arma
  // con las claves de subcategory en vez de con category. null = todas las secciones
  // plegadas (pedido explicito del dueño, nov 2026: probo la version de chips+grid
  // siempre expandido y la de modal, ninguna le gusto -- "acordeon, cada categoria
  // plegada por defecto, tocarla expande in-place sin tapar el resto de la pagina").
  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const [categorySearch, setCategorySearch] = useState("");
  // Item abierto en la grilla de iconos (ver renderItemIconGrid) -- uno a la vez, tipo
  // acordeon: tocar otro icono cierra el anterior. Pedido explicito del dueño (nov 2026,
  // seccion Materiales): la tabla-matriz se veia "fea" con filas dentadas (items con 5
  // grados al lado de items con 1 solo) cuando hay muchos items -- la grilla de puro
  // icono es pareja sin importar cuantos grados tenga cada uno, y el detalle de grados
  // aparece recien al tocar, en vez de mostrar las 5 columnas siempre para todos.
  const [expandedPresetId, setExpandedPresetId] = useState<string | null>(null);

  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cancelled, setCancelled] = useState(false);
  const [paywalled, setPaywalled] = useState(false);
  const [matches, setMatches] = useState<Match[] | null>(null);
  const [searchMeta, setSearchMeta] = useState<{ candidatesFound: number; checked: number } | null>(null);
  // Estado del boton "Avisarme por correo" del estado vacio (ver mas abajo) -- guarda los
  // filtros actuales como una alerta (ver app/api/alerts/route.ts) para que el cron de
  // lib/alerts.ts avise por correo apenas aparezca una cuenta que matchee, sin tener que
  // volver a esta pagina.
  const [savingAlert, setSavingAlert] = useState(false);
  const [alertSaved, setAlertSaved] = useState(false);
  const [alertError, setAlertError] = useState(false);
  const [recentJobs, setRecentJobs] = useState<RecentJob[]>([]);
  const [showAllRecent, setShowAllRecent] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [sortKey, setSortKey] = useState<SortKey>("newest");
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const currentJobIdRef = useRef<string | null>(null);
  const stopRequestedRef = useRef(false);
  // Bug real (dic 2026, reportado por el dueño: "no funciona el detener busqueda") --
  // antes stopSearch solo ponia stopRequestedRef en true, pero el tick que YA estaba en
  // vuelo (ver tickLoop abajo) seguia esperando su propio fetch hasta que terminara solo
  // (podia tardar hasta 180s un dia que la API de MIR4 anda lenta) antes de que el loop
  // volviera a chequear el flag. Este AbortController deja cortar ESE fetch puntual al
  // toque, asi "Detener busqueda" responde de inmediato en vez de sentirse roto.
  const tickAbortControllerRef = useRef<AbortController | null>(null);
  // Tira horizontal de "Seleccionados" (ver selectedStrip mas abajo) -- scroll con los
  // botones ‹/› en vez de obligar al usuario a arrastrar con el mouse/trackpad.
  const selectedStripRef = useRef<HTMLDivElement>(null);
  function scrollSelectedStrip(delta: number) {
    selectedStripRef.current?.scrollBy({ left: delta, behavior: "smooth" });
  }

  const sortedMatches = useMemo(() => {
    if (!matches) return null;
    const arr = [...matches];
    switch (sortKey) {
      case "price-asc":
        return arr.sort((a, b) => a.precio_usd - b.precio_usd);
      case "price-desc":
        return arr.sort((a, b) => b.precio_usd - a.precio_usd);
      case "power-desc":
        return arr.sort((a, b) => b.poder - a.poder);
      case "level-desc":
        return arr.sort((a, b) => b.nivel - a.nivel);
      default:
        return arr;
    }
  }, [matches, sortKey]);

  function resetAll() {
    setFields(defaultFields);
    setCategorySearch("");
  }

  function toggleExpanded(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  useEffect(() => {
    fetch("/api/presets", { cache: "no-store" })
      .then((res) => res.json())
      .then(
        (data: {
          presets: ItemPresetInfo[];
          grades: GradeOption[];
          tiers: GradeOption[];
          resources: ResourceOption[];
          classes: ClassOption[];
          regions: RegionOption[];
        }) => {
          setPresets(data.presets);
          setGrades(data.grades);
          setTiers(data.tiers);
          setResources(data.resources);
          setClasses(data.classes);
          setRegions(data.regions);
        },
      )
      .catch(() => {});
  }, []);

  async function loadRecentJobs() {
    try {
      const res = await fetch(`/api/search/general/jobs?category=${jobCategory}`, { cache: "no-store" });
      const data: { jobs: RecentJob[] } = await res.json();
      const jobs = data.jobs ?? [];
      setRecentJobs(jobs);
      const running = jobs.find((j) => j.status === "running");
      if (running) resumeJob(running.jobId);
    } catch {
      // nada que hacer si falla -- simplemente no hay busquedas recientes para mostrar
    }
  }

  async function tickLoop(jobId: string) {
    while (!stopRequestedRef.current) {
      const controller = new AbortController();
      tickAbortControllerRef.current = controller;
      let res: Response;
      try {
        res = await fetch(`/api/search/general/jobs/${jobId}`, { method: "POST", signal: controller.signal });
      } catch (err) {
        if (stopRequestedRef.current) break; // abortado a proposito por stopSearch, no es un error real
        throw err;
      }
      // Bug real (dic 2026: "Unexpected token 'A', 'An error o'... is not valid JSON") --
      // si el servidor se corta a la fuerza (timeout de la plataforma) antes de devolver
      // su propio JSON, el body es la pagina de error generica de Vercel. res.json() tira
      // un SyntaxError crudo en ese caso -- lo distinguimos aca para mostrar un mensaje
      // que se entienda en vez del error de parseo tal cual.
      let data;
      try {
        data = await res.json();
      } catch {
        throw new Error(t("errorGeneric"));
      }
      if (!res.ok) throw new Error(data.error ?? t("errorGeneric"));
      setMatches(data.matches);
      setSearchMeta({ candidatesFound: data.candidatesFound, checked: data.checkedCount });
      if (data.status !== "running") break;
    }
    loadRecentJobs();
  }

  async function resumeJob(jobId: string) {
    setSearching(true);
    setError(null);
    setCancelled(false);
    stopRequestedRef.current = false;
    currentJobIdRef.current = jobId;
    try {
      const res = await fetch(`/api/search/general/jobs/${jobId}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? t("errorGeneric"));
      setMatches(data.matches);
      setSearchMeta({ candidatesFound: data.candidatesFound, checked: data.checkedCount });
      if (data.status === "running") await tickLoop(jobId);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSearching(false);
      currentJobIdRef.current = null;
    }
  }

  async function viewJob(jobId: string) {
    setError(null);
    setPaywalled(false);
    try {
      const res = await fetch(`/api/search/general/jobs/${jobId}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? t("errorGeneric"));
      setMatches(data.matches);
      setSearchMeta({ candidatesFound: data.candidatesFound, checked: data.checkedCount });
      if (data.status === "running") await resumeJob(jobId);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  // Trabajo de busqueda guardado en Firestore: se procesa en tandas cortas (tick) hasta
  // terminar TODOS los candidatos, sin importar cuanto tarde. Al estar persistido, si el
  // usuario recarga la pagina mientras una busqueda sigue corriendo, la retoma sola en
  // vez de perderla -- y queda la lista de "busquedas recientes" para volver a ver
  // resultados viejos sin tener que buscar de nuevo.
  useEffect(() => {
    fetch(`/api/search/general/jobs?category=${jobCategory}`, { cache: "no-store" })
      .then((res) => res.json())
      .then((data: { jobs: RecentJob[] }) => {
        const jobs = data.jobs ?? [];
        setRecentJobs(jobs);
        const running = jobs.find((j) => j.status === "running");
        if (running) resumeJob(running.jobId);
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const categoryLabels: Record<ItemPresetCategory, string> = {
    materials: t("categoryMaterials"),
    summons: t("categorySummons"),
    equipment: t("categoryEquipment"),
    boxes: t("categoryBoxes"),
    other: t("categoryOther"),
    "magic-stones": t("categoryMagicStones"),
    custom: t("categoryCustom"),
  };

  // El id/category de cada preset es fijo, pero el label/description vienen del servidor
  // en un solo idioma (español) -- se pisan aca con la traduccion si existe, en vez de
  // dejar texto mezclado cuando la UI esta en ingles.
  const localizedPresets = useMemo(
    () =>
      presets
        .filter((p) => categories.includes(p.category))
        .filter((p) => !subcategoryAllowlist || (!!p.subcategory && subcategoryAllowlist.includes(p.subcategory)))
        .map((p) => ({
          ...p,
          label: tp.has(`items.${p.id}.label`) ? tp(`items.${p.id}.label`) : p.label,
          description: tp.has(`items.${p.id}.description`) ? tp(`items.${p.id}.description`) : p.description,
        })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [presets, tp, subcategoryAllowlist],
  );

  // Materiales llego a tener ~66 presets en una categoria sola -- lista plana de puro
  // scroll, nada practico (feedback del usuario, nov 2026). Cuando la pagina pasa UNA
  // sola categoria pero sus presets traen subcategory (ver lib/presets.ts), el rail (el
  // mismo panel de dos columnas que ya usa Sundry) se arma agrupando por subcategory en
  // vez de por categoria -- Equipamiento/PvP/etc, con 1-2 presets sin subcategory, siguen
  // mostrando la lista plana de siempre.
  // "crafting"/"herbs"/"gems"/"dragon" son los baldes de Material de Fabricacion
  // (ingredientes crudos de recoleccion); los que siguen son los de Material de
  // Crecimiento (progresion/mejora de equipo) -- division confirmada contra datos reales
  // (encuesta de 183 cuentas, nov 2026, ver comentarios en lib/presets.ts). El orden deja
  // Fabricacion primero para que la fila de chips lea de izquierda a derecha en ese orden
  // logico. "codex-gear"/"sala de escritura" que el dueño menciono NO se agregaron: la
  // encuesta no encontro ningun item tradeable real con esos nombres.
  const SUBCATEGORY_LABELS: Record<string, string> = {
    crafting: "Crafteo de Equipo",
    herbs: "Hierbas y Esencias",
    gems: "Piedras y Fragmentos",
    dragon: "Materiales de Dragón",
    "growth-stones": "Piedras de Desarrollo",
    "enchant-scrolls": "Pergaminos Encantadores",
    training: "Materiales de Entrenamiento",
    ascension: "Materiales de Ascenso",
    antiquity: "Material de Antigüedad",
    "dragon-reforge": "Reforja de Dragón",
    infusion: "Materiales de Infusión",
  };
  const SUBCATEGORY_ORDER = [
    "crafting",
    "herbs",
    "gems",
    "dragon",
    "growth-stones",
    "enchant-scrolls",
    "training",
    "ascension",
    "antiquity",
    "dragon-reforge",
    "infusion",
  ];

  // Piedras Magicas (categoria "magic-stones") y Equipamiento ("equipment") no traen
  // subcategory en lib/presets.ts (ese campo es SOLO de Materiales) pero son paginas de
  // UNA sola categoria, asi que sin esto caian en la lista plana de siempre -- y Piedras
  // Magicas sola llego a ~59 presets (feedback del dueño, nov 2026: "los filtros estan
  // mal puestos"), la lista plana mas larga de todo el sitio. En vez de tocar
  // lib/presets.ts (fuera de alcance), se deriva un agrupamiento sintetico aca mismo a
  // partir del PREFIJO del id (estable, ya separa "Magic Stone de X" de "Mystical Piece
  // de Y", y las piezas de equipo por tipo de slot) para darle a estas dos paginas el
  // mismo rail+busqueda-por-grupo que ya tiene Materiales, sin cambiar que items existen.
  const SYNTHETIC_GROUP_RULES: Record<string, { key: string; ids: RegExp | string[] }[]> = {
    "magic-stones": [
      { key: "magicStoneType", ids: /^(magic-stone-|moonlight-magic-stone)/ },
      { key: "mysticalPiece", ids: /^mystical-piece-/ },
    ],
    equipment: [
      // Armas primero (pedido explicito del dueño, nov 2026: "en equipamiento va el
      // arma y el arma secundaria") -- antes "Arma Secundaria" no tenia grupo propio y
      // caia en "Otros" junto al preset generico "Cualquier pieza", sin que se notara
      // que existia.
      { key: "equipWeapon", ids: ["equipment-weapon", "equipment-secondary-weapon"] },
      { key: "equipArmor", ids: ["equipment-chest", "equipment-legs", "equipment-gloves", "equipment-boots", "equipment-belt"] },
      {
        key: "equipAccessory",
        ids: ["equipment-necklace", "equipment-bracelet", "equipment-ring", "equipment-earrings", "equipment-medallion", "equipment-charm", "equipment-majestic-seal"],
      },
      // Tesoro Ancestral (mainType 26) es una familia de accesorios DISTINTA a la de
      // arriba (se consigue de cajas EXDRA) -- pregunta explicita del dueño, nov 2026,
      // viendo el picker real de xdraco: "tesoros ancestrales no son lo mismo que
      // accesorios". Grupo propio para que no se mezclen ni se confundan.
      {
        key: "equipAncientTreasure",
        ids: [
          "ancient-treasure-accessory",
          "ancient-treasure-ring",
          "ancient-treasure-necklace",
          "ancient-treasure-bracelet",
          "ancient-treasure-earrings",
        ],
      },
    ],
  };
  const SYNTHETIC_GROUP_ORDER: Record<string, string[]> = {
    "magic-stones": ["magicStoneType", "mysticalPiece", "other"],
    equipment: ["equipWeapon", "equipArmor", "equipAccessory", "equipAncientTreasure", "other"],
  };
  const SYNTHETIC_GROUP_LABELS: Record<string, string> = {
    magicStoneType: "Magic Stone (por tipo)",
    mysticalPiece: "Mystical Piece",
    equipWeapon: "Armas",
    equipArmor: "Armadura",
    equipAccessory: "Accesorios",
    equipAncientTreasure: "Tesoro Ancestral",
    other: "Otros",
  };
  // Umbral minimo de presets antes de molestarse en subdividir una categoria sola -- por
  // debajo de esto la lista plana de siempre ya es corta y no necesita rail.
  const SYNTHETIC_GROUPING_THRESHOLD = 12;

  function syntheticGroupKeyOf(category: ItemPresetCategory, id: string): string | null {
    const rules = SYNTHETIC_GROUP_RULES[category];
    if (!rules) return null;
    for (const rule of rules) {
      const matches = Array.isArray(rule.ids) ? rule.ids.includes(id) : rule.ids.test(id);
      if (matches) return rule.key;
    }
    return "other";
  }

  // Desde que "Inventario" pasa TODAS las categorias juntas (consolidacion de
  // Materiales/Equipamiento/Piedras Magicas/Sundry en una sola pagina, pedido explicito
  // del dueño, nov 2026: "todos los demas quitalos... vamos a poner todo para que el
  // usuario elija que quiere buscar"), cada categoria necesita decidir SU PROPIO modo de
  // agrupamiento (por subcategory real, por el agrupamiento sintetico de prefijo de id, o
  // plana) de forma independiente -- antes esto asumia una sola categoria a la vez y una
  // categoria sin subcategory "tapaba" a las demas que si la tenian.
  const categoryModes = useMemo(() => {
    const modes: Partial<Record<ItemPresetCategory, "subcategory" | "synthetic" | "flat">> = {};
    for (const cat of categories) {
      const presetsInCat = localizedPresets.filter((p) => p.category === cat);
      if (presetsInCat.length === 0) continue;
      if (presetsInCat.some((p) => p.subcategory)) modes[cat] = "subcategory";
      else if (SYNTHETIC_GROUP_RULES[cat] && presetsInCat.length > SYNTHETIC_GROUPING_THRESHOLD) modes[cat] = "synthetic";
      else modes[cat] = "flat";
    }
    return modes;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localizedPresets, categories]);

  // La clave de grupo lleva el prefijo de categoria ("materials::crafting",
  // "equipment::equipArmor") para que dos categorias con el mismo nombre de subgrupo
  // (poco probable, pero posible) nunca choquen entre si.
  function groupKeyOf(p: ItemPresetInfo): string {
    const mode = categoryModes[p.category];
    if (mode === "subcategory" && p.subcategory) return `${p.category}::${p.subcategory}`;
    if (mode === "synthetic") return `${p.category}::${syntheticGroupKeyOf(p.category, p.id) ?? "other"}`;
    return p.category;
  }

  const groups = useMemo(() => {
    const result: { key: string; label: string; icon: ItemPresetCategory }[] = [];
    for (const cat of categories) {
      const mode = categoryModes[cat];
      if (!mode) continue;
      const presetsInCat = localizedPresets.filter((p) => p.category === cat);
      if (mode === "subcategory") {
        for (const key of SUBCATEGORY_ORDER) {
          if (presetsInCat.some((p) => p.subcategory === key)) {
            result.push({
              key: `${cat}::${key}`,
              label: tp.has(`subcategories.${key}`) ? tp(`subcategories.${key}`) : SUBCATEGORY_LABELS[key],
              icon: cat,
            });
          }
        }
      } else if (mode === "synthetic") {
        const order = SYNTHETIC_GROUP_ORDER[cat] ?? [];
        for (const key of order) {
          if (presetsInCat.some((p) => syntheticGroupKeyOf(p.category, p.id) === key)) {
            result.push({
              key: `${cat}::${key}`,
              label: tp.has(`subcategories.${key}`) ? tp(`subcategories.${key}`) : SYNTHETIC_GROUP_LABELS[key],
              icon: cat,
            });
          }
        }
      } else {
        result.push({ key: cat, label: categoryLabels[cat], icon: cat });
      }
    }
    return result;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localizedPresets, categories, categoryModes, tp]);

  // activeGroup (la pestaña de subcategoria) siempre tiene que ser una de las
  // subcategorias REALES de esta pagina -- si no hay ninguna valida (los presets
  // cambiaron en caliente), cae a la primera en vez de quedar en null (a diferencia del
  // acordeon de antes, esto es un sistema de pestañas, siempre hay una activa).
  useEffect(() => {
    if (groups.length > 0 && !groups.some((g) => g.key === activeGroup)) {
      setActiveGroup(groups[0].key);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groups]);
  const localizedGrades = useMemo(
    () => grades.map((g) => (tp.has(`grades.${g.code}`) ? { ...g, label: tp(`grades.${g.code}`) } : g)),
    [grades, tp],
  );
  const localizedTiers = useMemo(
    () => tiers.map((g) => (tp.has(`tiers.${g.code}`) ? { ...g, label: tp(`tiers.${g.code}`) } : g)),
    [tiers, tp],
  );
  const localizedClasses = useMemo(
    () => classes.map((c) => (c.code === 0 ? { ...c, label: tp("classesAll") } : c)),
    [classes, tp],
  );
  const localizedRegions = useMemo(
    () =>
      regions.map((r) => {
        if (r.code === "") return { ...r, label: tp("regionsAll") };
        return tp.has(`regions.${r.code}`) ? { ...r, label: tp(`regions.${r.code}`) } : r;
      }),
    [regions, tp],
  );

  function update<K extends keyof FilterFields>(key: K, value: FilterFields[K]) {
    setFields((prev) => ({ ...prev, [key]: value }));
  }

  // Multi-seleccion de clase/servidor (pedido explicito del dueño, nov 2026: "poder
  // filtrar mas de un servidor o clases juntas") -- tocar "Todas"/"Todos" limpia la
  // seleccion (vacio = sin filtro, mismo significado que antes tenia classId=0/
  // region=""), tocar una clase/servidor puntual la agrega o saca del array.
  function toggleClass(code: number) {
    if (code === 0) {
      update("classIds", []);
      return;
    }
    setFields((prev) => ({
      ...prev,
      classIds: prev.classIds.includes(code) ? prev.classIds.filter((c) => c !== code) : [...prev.classIds, code],
    }));
  }

  function toggleRegion(code: string) {
    if (code === "") {
      update("regions", []);
      return;
    }
    setFields((prev) => ({
      ...prev,
      regions: prev.regions.includes(code) ? prev.regions.filter((r) => r !== code) : [...prev.regions, code],
    }));
  }

  // Multi-seleccion de recurso de cuenta (pedido explicito del dueño, nov 2026: "los
  // recursos dividelos con sus respectivos iconos para que se puedan seleccionar
  // individualmente o conjuntamente") -- tocar un icono agrega/saca ese recurso del
  // filtro, cada uno con su propio minimo (todos se combinan con AND, ver
  // checkGeneralCandidate en lib/engine/categories/general.ts).
  const DEFAULT_RESOURCE_MIN = 1000000;
  function toggleResource(code: string) {
    setFields((prev) => ({
      ...prev,
      resourceFilters: prev.resourceFilters.some((f) => f.type === code)
        ? prev.resourceFilters.filter((f) => f.type !== code)
        : [...prev.resourceFilters, { type: code, min: DEFAULT_RESOURCE_MIN }],
    }));
  }

  function setResourceMin(code: string, min: number) {
    setFields((prev) => ({
      ...prev,
      resourceFilters: prev.resourceFilters.map((f) => (f.type === code ? { ...f, min } : f)),
    }));
  }

  // Las tarjetas de "Seleccionados" se identifican por INDICE, no por presetId -- desde
  // que cada tile objeto+rareza agrega su propia entrada independiente, un mismo preset
  // (ej. Acero) puede tener varias entradas a la vez (Acero Rara, Acero Legendaria), asi
  // que presetId solo ya no identifica una entrada unica.
  function removeItemFilterAt(index: number) {
    setFields((prev) => ({ ...prev, itemFilters: prev.itemFilters.filter((_, i) => i !== index) }));
  }

  function updateItemFilterAt(index: number, patch: Partial<ItemFilter>) {
    setFields((prev) => ({
      ...prev,
      itemFilters: prev.itemFilters.map((f, i) => (i === index ? { ...f, ...patch } : f)),
    }));
  }

  // El picker de tiles: un click en un tile de objeto+rareza agrega o saca ESA entrada
  // puntual (presetId + exactamente esa rareza, o sin rareza para presets de grado fijo)
  // sin tocar otras entradas del mismo preset con otra rareza.
  function toggleGradeTile(preset: ItemPresetInfo, grade: string | null) {
    setFields((prev) => {
      const idx = prev.itemFilters.findIndex(
        (f) =>
          f.presetId === preset.id &&
          (grade ? f.targetGrades.length === 1 && f.targetGrades[0] === grade : f.targetGrades.length === 0),
      );
      if (idx >= 0) {
        return { ...prev, itemFilters: prev.itemFilters.filter((_, i) => i !== idx) };
      }
      const newFilter: ItemFilter = {
        presetId: preset.id,
        customSearchTerm: "",
        // Equipo no stackea como los materiales -- pedir "10+" de un arma Legendaria no
        // tiene sentido, con 1 sola pieza ya alcanza. El 10 de default se queda para todo
        // lo demas (materiales/piedras/etc). Pedido explicito del dueño, nov 2026: "en los
        // equipamientos el minimo predefinido... sea 1 no el 10 que se usa en materiales".
        minQuantity: preset.category === "equipment" ? 1 : 10,
        onlyTradeable: false,
        required: false,
        targetGrades: grade ? [grade] : [],
        targetTiers: [],
      };
      return { ...prev, itemFilters: [...prev.itemFilters, newFilter] };
    });
  }

  function isGradeTileSelected(preset: ItemPresetInfo, grade: string | null): boolean {
    return fields.itemFilters.some(
      (f) =>
        f.presetId === preset.id &&
        (grade ? f.targetGrades.length === 1 && f.targetGrades[0] === grade : f.targetGrades.length === 0),
    );
  }

  function gradeTileQuantity(preset: ItemPresetInfo, grade: string | null): number | undefined {
    return fields.itemFilters.find(
      (f) =>
        f.presetId === preset.id &&
        (grade ? f.targetGrades.length === 1 && f.targetGrades[0] === grade : f.targetGrades.length === 0),
    )?.minQuantity;
  }

  function setGradeTileQuantity(preset: ItemPresetInfo, grade: string | null, value: number) {
    setFields((prev) => ({
      ...prev,
      itemFilters: prev.itemFilters.map((f) =>
        f.presetId === preset.id &&
        (grade ? f.targetGrades.length === 1 && f.targetGrades[0] === grade : f.targetGrades.length === 0)
          ? { ...f, minQuantity: value }
          : f,
      ),
    }));
  }

  // Tier pegado al tile de rareza (solo equipamiento, ver RarityTile) -- mismo patron de
  // lookup por presetId+grado que gradeTileQuantity/setGradeTileQuantity de arriba.
  function gradeTileTier(preset: ItemPresetInfo, grade: string | null): string | undefined {
    return fields.itemFilters.find(
      (f) =>
        f.presetId === preset.id &&
        (grade ? f.targetGrades.length === 1 && f.targetGrades[0] === grade : f.targetGrades.length === 0),
    )?.targetTiers[0];
  }

  function setGradeTileTier(preset: ItemPresetInfo, grade: string | null, tier: string) {
    setFields((prev) => ({
      ...prev,
      itemFilters: prev.itemFilters.map((f) =>
        f.presetId === preset.id &&
        (grade ? f.targetGrades.length === 1 && f.targetGrades[0] === grade : f.targetGrades.length === 0)
          ? { ...f, targetTiers: tier ? [tier] : [] }
          : f,
      ),
    }));
  }

  async function runSearch() {
    setSearching(true);
    setError(null);
    setCancelled(false);
    setPaywalled(false);
    setMatches(null);
    setSearchMeta(null);
    stopRequestedRef.current = false;
    try {
      const res = await fetch("/api/search/general/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, category: jobCategory, wemixFallbackUsd: 0.26 }),
      });
      const data = await res.json();
      if (res.status === 402) {
        setPaywalled(true);
        return;
      }
      if (!res.ok) throw new Error(data.error ?? t("errorGeneric"));
      currentJobIdRef.current = data.jobId;
      setMatches(data.matches);
      setSearchMeta({ candidatesFound: data.candidatesFound, checked: data.checkedCount });
      if (data.status === "running") await tickLoop(data.jobId);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSearching(false);
      currentJobIdRef.current = null;
    }
  }

  async function saveAlert() {
    setSavingAlert(true);
    setAlertError(false);
    try {
      const res = await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: jobCategory,
          name: tNav(`nav.${CATEGORY_NAV_KEY[jobCategory] ?? jobCategory}`),
          criteria: { ...fields, wemixFallbackUsd: 0.26 },
        }),
      });
      if (!res.ok) throw new Error("No se pudo guardar la alerta");
      setAlertSaved(true);
    } catch {
      setAlertError(true);
    } finally {
      setSavingAlert(false);
    }
  }

  function stopSearch() {
    stopRequestedRef.current = true;
    setCancelled(true);
    tickAbortControllerRef.current?.abort();
    if (currentJobIdRef.current) {
      fetch(`/api/search/general/jobs/${currentJobIdRef.current}`, { method: "DELETE" }).catch(() => {});
    }
  }

  // Cada objeto real + rareza real es su propio tile clickeable (en vez de una fila de
  // texto con descripcion larga) -- los presets gradeable muestran un tile por rareza
  // (hasta el gradeCap si tiene uno, ej. Equipamiento no llega a Legendaria); los de
  // grado fijo (tickets, cajas puntuales) muestran un solo tile sin borde de rareza.
  function renderPresetTiles(p: ItemPresetInfo) {
    // Si el preset tiene datos reales de imagen (p.images, sacados de la encuesta en
    // vivo), eso es la fuente de verdad de que grados existen de verdad para ese item --
    // mucho mas preciso que el gradeCap manual, que es por preset y no por grado puntual
    // (ej. Old Silver solo existe en grado Rara en la data real, pero no tenia gradeCap
    // asi que mostraba 5 tiles con 4 vacios/grises). Si no hay p.images (los catch-all
    // amplios, ver BROAD_CATCHALL_PRESET_IDS), cae al gradeCap de siempre.
    const gradesToShow = p.gradeable
      ? localizedGrades.filter((g) =>
          p.images ? !!p.images[g.code] : !p.gradeCap || Number(g.code) <= Number(p.gradeCap),
        )
      : [null];
    return (
      <div key={p.id} className="flex flex-col gap-1.5">
        <div className="flex items-center gap-1.5" title={p.description}>
          <CategoryTypeIcon category={p.category} className="h-3.5 w-3.5 shrink-0 text-text-dim" />
          <span className="text-xs font-semibold text-text">{p.label}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {gradesToShow.map((g) => {
            const grade = g?.code ?? null;
            const selected = isGradeTileSelected(p, grade);
            return (
              <RarityTile
                key={grade ?? "fixed"}
                icon={presetFallbackIcon(p.id, p.category, "h-7 w-7")}
                imageUrl={p.images?.[grade ?? "fixed"]}
                label={g?.label ?? p.label}
                grade={grade ?? undefined}
                selected={selected}
                onToggle={() => toggleGradeTile(p, grade)}
                quantity={selected ? gradeTileQuantity(p, grade) : undefined}
                onQuantityChange={selected ? (v: number) => setGradeTileQuantity(p, grade, v) : undefined}
                quantityLabel={t("minAmount")}
              />
            );
          })}
        </div>
      </div>
    );
  }

  // Grados reales del juego, de menor a mayor rareza -- mismo orden que ya usa el resto
  // del sitio (Poco Comun/Rara/Epica/Legendaria/Mitica = codigos "2".."6").
  const GRADE_CODES = ["2", "3", "4", "5", "6"];

  // Grilla de iconos por item (un tile = un item, sin los 5 grados mostrados de entrada)
  // -- reemplaza la tabla-matriz anterior (fila = item, columna = grado), que quedaba
  // "dentada" y fea en subcategorias con muchos items (feedback explicito del dueño,
  // nov 2026, seccion Materiales: "esta tan feo... no hay manera de vender eso"): items
  // con los 5 grados al lado de items con 1 solo grado dejaba la tabla llena de huecos
  // vacios. La grilla es pareja sin importar cuantos grados tenga cada item -- el borde
  // se tiñe con el MEJOR grado disponible como pista de valor a simple vista, y tocar el
  // icono abre su detalle de grados+cantidad en una fila propia (acordeon, uno a la vez)
  // en vez de mostrar todo de entrada.
  function renderItemIconGrid(items: ItemPresetInfo[]) {
    if (items.length === 0) {
      return <p className="px-3 py-8 text-center text-sm text-text-dim">{t("noPresetMatches")}</p>;
    }
    const openPreset = items.find((p) => p.id === expandedPresetId);
    return (
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2 rounded-lg border border-line bg-bg p-3">
          {items.map((p) => {
            const isOpen = expandedPresetId === p.id;
            const selectedCount = fields.itemFilters.filter((f) => f.presetId === p.id).length;
            // Preview SIEMPRE en Legendaria ("5") cuando existe -- antes se usaba el grado
            // MAS ALTO disponible, que para la mayoria de los items es Legendaria (tope
            // real de grado) pero para las Magic Stone con variante Mitica (antidemon/
            // focus/mana/vigor, grado "6") terminaba mostrando la version Mitica en el
            // preview mientras el resto de piedras mostraba Legendaria -- inconsistente a
            // simple vista en la grilla. Pedido explicito del dueño, nov 2026: "las
            // imagenes ponlas todas de como se ven las piedras legendarias en su
            // respectiva version" (el detalle expandido de abajo SI sigue mostrando cada
            // grado real, Mitica incluida, sin tocar).
            const PREVIEW_GRADE_PRIORITY = ["5", "4", "3", "2", "6"];
            const bestGrade = p.gradeable ? PREVIEW_GRADE_PRIORITY.find((code) => p.images?.[code]) : undefined;
            const previewImage = p.gradeable ? (bestGrade ? p.images?.[bestGrade] : undefined) : (p.images?.fixed ?? undefined);
            return (
              <div key={p.id} className="relative">
                <RarityTile
                  icon={presetFallbackIcon(p.id, p.category, "h-5 w-5")}
                  imageUrl={previewImage}
                  label={p.label}
                  showCaptionAlways
                  selected={isOpen}
                  onToggle={() => setExpandedPresetId(isOpen ? null : p.id)}
                  quantityLabel={t("minAmount")}
                />
                {selectedCount > 0 && (
                  <span className="badge-enter pointer-events-none absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full border border-bg bg-accent px-1 text-[10px] font-semibold text-accent-ink">
                    {selectedCount}
                  </span>
                )}
              </div>
            );
          })}
        </div>
        {/* Detalle del item abierto, SIEMPRE en esta misma zona fija debajo de la grilla
            completa -- antes se insertaba EN MEDIO de la grilla (basis-full forzaba un
            salto de linea), empujando tambien a los items NO seleccionados hacia abajo.
            Pedido explicito del dueño, nov 2026: "cuando seleccionas un objeto los no
            seleccionados pasan abajo pero entonces es confuso porque los resultados del
            seleccionado tambien estan abajo" -- ahora la grilla nunca se reordena ni
            empuja nada al abrir un item, y "abajo" significa una sola cosa siempre: el
            detalle del item abierto. */}
        {openPreset &&
          (() => {
            const p = openPreset;
            const availableGrades = p.gradeable
              ? GRADE_CODES.filter((code) => (p.images ? !!p.images[code] : !p.gradeCap || Number(code) <= Number(p.gradeCap)))
              : [];
            return (
              <div className="rounded-lg border border-accent/40 bg-accent-soft/10 p-3">
                <div className="mb-2.5 flex items-center gap-2" title={p.description}>
                  <CategoryTypeIcon category={p.category} className="h-4 w-4 shrink-0 text-accent" />
                  <span className="text-sm font-medium text-text">{p.label}</span>
                </div>
                <div className="flex flex-wrap gap-3">
                  {p.gradeable
                    ? availableGrades.map((code) => {
                        const g = localizedGrades.find((grade) => grade.code === code);
                        const selected = isGradeTileSelected(p, code);
                        return (
                          <RarityTile
                            key={code}
                            icon={presetFallbackIcon(p.id, p.category, "h-5 w-5")}
                            imageUrl={p.images?.[code]}
                            label={g?.label ?? code}
                            grade={code}
                            selected={selected}
                            onToggle={() => toggleGradeTile(p, code)}
                            quantity={selected ? gradeTileQuantity(p, code) : undefined}
                            onQuantityChange={selected ? (v: number) => setGradeTileQuantity(p, code, v) : undefined}
                            quantityLabel={t("minAmount")}
                            tierOptions={p.category === "equipment" ? localizedTiers : undefined}
                            selectedTier={selected ? gradeTileTier(p, code) : undefined}
                            onTierChange={
                              p.category === "equipment" && selected ? (v: string) => setGradeTileTier(p, code, v) : undefined
                            }
                            tierAnyLabel={t("tierAny")}
                            tierTooltip={t("tierFilterTooltip")}
                          />
                        );
                      })
                    : (() => {
                        const selected = isGradeTileSelected(p, null);
                        return (
                          <RarityTile
                            icon={presetFallbackIcon(p.id, p.category, "h-5 w-5")}
                            imageUrl={p.images?.fixed}
                            label={t("fixedGradeLabel")}
                            selected={selected}
                            onToggle={() => toggleGradeTile(p, null)}
                            quantity={selected ? gradeTileQuantity(p, null) : undefined}
                            onQuantityChange={selected ? (v: number) => setGradeTileQuantity(p, null, v) : undefined}
                            quantityLabel={t("minAmount")}
                          />
                        );
                      })()}
                </div>
              </div>
            );
          })()}
      </div>
    );
  }

  const requiredCount = fields.itemFilters.filter((f) => f.required).length;
  const optionalCount = fields.itemFilters.length - requiredCount;
  const showCategoryRail = groups.length > 1;

  // Tira horizontal compacta en vez de columna lateral fija -- cada item elegido es un
  // chip de una sola linea (nombre+grado+cantidad+obligatorio+comerciable+quitar), no una
  // tarjeta apilada, para que quepan muchos sin empujar el layout (pedido explicito del
  // dueño, nov 2026: concepto de diseno elegido con tira horizontal de seleccionados
  // pegada al boton Buscar en vez de sidebar).
  const selectedStrip = (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="text-xs font-medium text-text-dim">{t("selectedTitle")}</span>
        {fields.itemFilters.length > 0 && (
          <span className="text-xs text-text-dim">
            {requiredCount > 0 && t("summaryRequired", { count: requiredCount })}
            {requiredCount > 0 && optionalCount > 0 && " · "}
            {optionalCount > 0 && t("summaryOptional", { count: optionalCount })}
          </span>
        )}
        {fields.itemFilters.length > 0 && (
          <button type="button" onClick={() => update("itemFilters", [])} className="text-xs text-epic transition hover:underline">
            {t("clearFilters")}
          </button>
        )}
      </div>
      {fields.itemFilters.length === 0 ? (
        <p className="text-xs text-text-dim">{t("selectedEmpty")}</p>
      ) : (
        <div className="flex min-w-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => scrollSelectedStrip(-240)}
            aria-label="scroll left"
            className="hidden shrink-0 rounded-full border border-line px-1.5 py-1 text-text-dim transition hover:border-accent hover:text-accent sm:flex"
          >
            ‹
          </button>
          <div ref={selectedStripRef} className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto scroll-smooth pb-1">
            {fields.itemFilters.map((filter, index) => {
              const preset = localizedPresets.find((p) => p.id === filter.presetId);
              const gradeLabel =
                filter.targetGrades.length === 1 ? localizedGrades.find((g) => g.code === filter.targetGrades[0])?.label : null;
              // El Tier ya se elige mas arriba, pegado al tile de rareza (ver RarityTile
              // en renderItemIconGrid) -- pedido explicito del dueño, nov 2026: el selector
              // ahi en la tira de abajo quedaba "abajo del todo" y lejos de donde se elige
              // la rareza. Aca solo se MUESTRA como texto (igual que gradeLabel), no se
              // vuelve a editar, para no tener dos controles editables para el mismo campo.
              const tierLabel =
                preset?.category === "equipment" && filter.targetTiers.length === 1
                  ? localizedTiers.find((g) => g.code === filter.targetTiers[0])?.label
                  : null;
              const details = [gradeLabel, tierLabel, `${formatQuantity(filter.minQuantity)}+`].filter(Boolean).join(" · ");
              return (
                // Rediseño "profesional" del chip (pedido explicito del dueño, nov 2026:
                // "no se entiende que se puede dar click e opcional y se ve muy pobre
                // asi") -- antes Obligatorio/Opcional y el punto de comerciable eran texto
                // plano/un punto de color flotando sin borde, sin ninguna señal de que
                // fueran botones. Ahora cada control tiene su propio borde + estado
                // marcado/vacio (circulo con check vs circulo hueco), separados del resto
                // del chip por un divisor vertical, como una fila de verdad en vez de un
                // pill unico con todo amontonado.
                <div
                  key={`${filter.presetId}-${index}`}
                  className={`flex shrink-0 items-stretch overflow-hidden whitespace-nowrap rounded-xl border text-xs transition ${
                    filter.required ? "border-accent/50 bg-accent-soft/30" : "border-line bg-surface"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2 px-3 py-2">
                    <CategoryTypeIcon category={preset?.category ?? "other"} className="h-4 w-4 shrink-0 text-accent" />
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate font-medium text-text">{preset?.label ?? filter.presetId}</span>
                      {details && <span className="truncate text-[10px] text-text-dim">{details}</span>}
                    </div>
                    {filter.presetId === "custom" && (
                      <input
                        type="text"
                        value={filter.customSearchTerm}
                        onChange={(e) => updateItemFilterAt(index, { customSearchTerm: e.target.value })}
                        placeholder={t("customPlaceholder")}
                        className="w-24 shrink-0 rounded border border-line bg-bg px-1.5 py-0.5 text-[11px] text-text outline-none focus:border-accent"
                      />
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5 border-l border-line bg-bg/50 px-2 py-1.5">
                    <button
                      type="button"
                      onClick={() => updateItemFilterAt(index, { required: !filter.required })}
                      title={filter.required ? t("requiredOn") : t("requiredOff")}
                      className={`flex shrink-0 items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-semibold transition ${
                        filter.required
                          ? "border-accent bg-accent text-accent-ink"
                          : "border-line text-text-dim hover:border-accent hover:text-accent"
                      }`}
                    >
                      {filter.required ? (
                        <svg width="8" height="8" viewBox="0 0 10 10" fill="none" className="shrink-0">
                          <path
                            d="M1.5 5l2.5 2.5L8.5 2.5"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      ) : (
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full border border-current" />
                      )}
                      {filter.required ? t("requiredLabel") : t("optionalLabel")}
                    </button>
                    <button
                      type="button"
                      onClick={() => updateItemFilterAt(index, { onlyTradeable: !filter.onlyTradeable })}
                      title={t("onlyTradeable")}
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition ${
                        filter.onlyTradeable
                          ? "border-positive bg-positive-soft text-positive"
                          : "border-line text-text-dim hover:border-positive hover:text-positive"
                      }`}
                    >
                      {/* Icono de etiqueta de precio (comerciable/vendible) -- NO se
                          reusa ResourcesNavIcon de arriba porque ese componente trae
                          text-accent fijo adentro, sin importar el estado del boton (acá
                          necesita verde cuando esta activo, gris cuando no). */}
                      <svg width="11" height="11" viewBox="0 0 12 12" fill="none" className="shrink-0">
                        <path
                          d="M1.5 1.5h4l5 5-4 4-5-5v-4z"
                          stroke="currentColor"
                          strokeWidth="1.1"
                          strokeLinejoin="round"
                        />
                        <circle cx="3.5" cy="3.5" r="0.7" fill="currentColor" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItemFilterAt(index)}
                      aria-label={t("removeFilter")}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-line text-text-dim transition hover:border-epic hover:bg-epic-soft hover:text-epic"
                    >
                      <CloseIcon className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => scrollSelectedStrip(240)}
            aria-label="scroll right"
            className="hidden shrink-0 rounded-full border border-line px-1.5 py-1 text-text-dim transition hover:border-accent hover:text-accent sm:flex"
          >
            ›
          </button>
        </div>
      )}
    </div>
  );

  // Extraido a variable para poder ubicarlo junto a selectedStrip en una sola fila
  // (concepto de diseno elegido, nov 2026) en vez de siempre debajo a todo el ancho --
  // la pagina de Recursos (sin items para elegir) lo sigue usando a todo el ancho.
  const searchBlock = (
    <div className="flex flex-col gap-3">
      {!subscribed ? (
        <button
          type="button"
          onClick={() => setPaywalled(true)}
          title={t("needsPremiumTooltip")}
          className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-line bg-bg px-5 py-3 text-sm font-semibold text-text-dim opacity-60 transition hover:opacity-80 sm:w-auto sm:min-w-56"
        >
          <LockIcon />
          {t("needsPremiumButton")}
        </button>
      ) : searching ? (
        <button
          type="button"
          onClick={stopSearch}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-epic bg-epic-soft px-5 py-3 text-sm font-semibold text-epic transition hover:bg-epic hover:text-bg sm:w-auto sm:min-w-56"
        >
          <StopIcon />
          {t("stopSearch")}
        </button>
      ) : (
        <button
          onClick={runSearch}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-accent-ink transition hover:brightness-110 sm:w-auto sm:min-w-56"
        >
          <SearchIcon className="shrink-0" />
          {t("search")}
          <ArrowRightIcon />
        </button>
      )}
      {searching && <span className="text-center text-xs text-text-dim">{t("searchingHint")}</span>}
      {cancelled && !searching && <span className="text-center text-xs text-text-dim">{t("searchCancelled")}</span>}
      {error && (
        <div className="flex flex-wrap items-center justify-center gap-2 text-center text-sm text-epic">
          {error}
          <button
            type="button"
            onClick={runSearch}
            disabled={searching}
            className="rounded-full border border-epic px-3 py-1 text-xs text-epic transition hover:bg-epic hover:text-bg disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t("retrySearch")}
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-5 py-6 sm:py-8">
      {/* Una sola columna de punta a punta (como el preview) -- el panel de filtros ya
          no esta encajonado en una columna angosta de 460px con una columna vacia al
          lado; los resultados aparecen debajo, no al costado. */}
      <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-xl text-text">
          <SlidersIcon className="h-4.5 w-4.5 text-accent" />
          {t("filtersTitle")}
        </h2>
        <button
          type="button"
          onClick={resetAll}
          className="flex items-center gap-1.5 text-xs text-text-dim transition hover:text-accent"
        >
          <ResetIcon />
          {t("resetAll")}
        </button>
      </div>

      {/* Basicos de cuenta y Clase&Servidor como 2 tarjetas separadas lado a lado
          (concepto de diseno elegido, nov 2026: "mas libertad creativa para cada
          seccion") en vez de un solo panel "Filtros" continuo -- deja claro que son 2
          grupos de filtros independientes, no una lista unica. Sliders en vez de campos
          de tipeo (pedido explicito del dueño: "que pueda deslizar... no tenga que estar
          escribiendo exactamente") -- precio y nivel son UN control de rango doble cada
          uno en vez de dos campos min/max separados. */}
      {/* 3ra vuelta de diseno de este bloque (nov 2026: "sigue sin ser estetico") -- las
          dos tarjetas eran un rounded-2xl liso tipo SaaS generico, sin relacion visual con
          el resto de la pantalla (PrimaryFilterFrame de abajo SI usa el chaflan+letterhead
          de "panel de juego"). Mismo chaflan achicado (panel-angular-sm, pensado para
          tarjetas compactas) + encabezado tipo letterhead en las dos, SIN glow (eso se
          reserva para el picker de items, que es el elemento protagonista de la pantalla).
          items-start en vez del stretch de grid por defecto: antes, como la tarjeta de
          Clase/Servidor tiene mas contenido (7 clases + 7 servidores en 2 filas cada uno),
          la de sliders se estiraba a la misma altura y quedaba con un hueco vacio enorme
          abajo. */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
        <div className="panel-angular-sm border border-line bg-surface">
          <div className="border-b border-line bg-accent-soft/40 px-5 py-3 sm:px-6">
            <h3 className="font-display text-sm font-semibold text-accent">{t("accountBasicsLabel")}</h3>
          </div>
          <div className="grid grid-cols-1 gap-x-6 gap-y-5 px-5 py-5 sm:grid-cols-2 sm:px-6 sm:py-6">
            <DualRangeSlider
              icon={<ResourcesNavIcon className="h-3 w-3 shrink-0" />}
              label={t("priceRangeLabel")}
              min={0}
              max={500}
              step={1}
              valueMin={fields.minPriceUsd}
              valueMax={fields.maxPriceUsd}
              onChangeMin={(v) => update("minPriceUsd", v)}
              onChangeMax={(v) => update("maxPriceUsd", v)}
              format={(v) => `$${v}`}
              openEnded
            />
            <DualRangeSlider
              icon={<LevelRankIcon className="h-3 w-3 shrink-0" />}
              label={t("levelRangeLabel")}
              min={1}
              max={200}
              step={1}
              valueMin={fields.levelMin}
              valueMax={fields.levelMax}
              onChangeMin={(v) => update("levelMin", v)}
              onChangeMax={(v) => update("levelMax", v)}
              format={(v) => `Lv.${v}`}
            />
            <SingleRangeSlider
              icon={<PowerIcon className="h-3 w-3 shrink-0" />}
              label={t("minPower")}
              min={0}
              max={300000}
              step={1000}
              value={fields.minPowerScore}
              onChange={(v) => update("minPowerScore", v)}
              format={(v) => v.toLocaleString("es")}
              openEnded
            />
            <SingleRangeSlider
              icon={<GridViewIcon className="h-2.5 w-2.5 shrink-0" />}
              label={t("minSlots")}
              min={0}
              max={100}
              step={1}
              value={fields.minSlotsUsed}
              onChange={(v) => update("minSlotsUsed", v)}
              format={(v) => String(v)}
              openEnded
            />
          </div>
        </div>

        <div className="panel-angular-sm border border-line bg-surface">
          <div className="border-b border-line bg-accent-soft/40 px-5 py-3 sm:px-6">
            <h3 className="font-display text-sm font-semibold text-accent">{t("classServerLabel")}</h3>
          </div>
          <div className="flex flex-col gap-4 px-5 py-5 sm:px-6 sm:py-6">
            {/* Vuelta a la distribucion original (grilla de opciones siempre visible, sin
                dropdown/overlay) -- pedido explicito del dueño, nov 2026, viendo el
                dropdown real: "esta malisimo... dejar la distribucion anterior pero en
                vez de que se seleccionaban como antes... que sean selection boxes". El
                dropdown metia problemas nuevos (scrollbar nativo feo sin estilo, ancho
                completo exagerado para una lista corta) que la grilla plana nunca tuvo.
                Cada opcion ahora es un checkbox real (cuadrado + check) en vez de un pill
                de borde que no comunicaba "esto es multi-seleccion" -- mismo fix que pidio
                el dueño, sin el overlay. */}
            <ClassServerCheckGrid
              label={t("classLabel")}
              options={localizedClasses}
              isActive={(code) => (code === 0 ? fields.classIds.length === 0 : fields.classIds.includes(code))}
              onToggle={toggleClass}
            />
            <ClassServerCheckGrid
              label={t("regionLabel")}
              options={localizedRegions}
              isActive={(code) => (code === "" ? fields.regions.length === 0 : fields.regions.includes(code))}
              onToggle={toggleRegion}
            />
          </div>
        </div>
      </div>

      {/* El picker de presets ES el filtro principal de esta pagina -- mismo
            tratamiento "elevado" con acento que ya usan Conquista en Mineros y crafteo
            en Legendarios, en vez de una seccion mas con el mismo peso visual que
            Personaje o Mas opciones. Solo se renderiza si esta pagina tiene items para
            elegir -- la pagina de Recursos (categories=[]) no tiene picker, solo el
            filtro de recurso de abajo. */}
        {categories.length > 0 && (
        <PrimaryFilterFrame title={itemsSectionTitle ?? ""} hint={itemsSectionHint} badge={fields.itemFilters.length || undefined}>
          {showCategoryRail ? (
            // Rail de subcategoria a la izquierda (vertical en desktop, fila con scroll
            // horizontal en mobile) + grilla de iconos a la derecha -- "Seleccionados" ya
            // no vive en una columna lateral aca, se movio a la tira horizontal pegada al
            // boton Buscar (concepto de diseno elegido, nov 2026). Cada familia
            // (Materiales de Fabricacion/Crecimiento, Equipamiento, Piedras Magicas,
            // Invocaciones y Otros) es su propia pagina, asi que ya no hace falta una
            // pestaña de familia por encima de esto -- cada pagina ya es una sola familia.
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[180px_minmax(0,1fr)]">
              <div className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:border-r lg:border-line lg:pb-0 lg:pr-3">
                {groups.map((group) => {
                  const items = localizedPresets.filter((p) => groupKeyOf(p) === group.key);
                  if (items.length === 0) return null;
                  const selectedInCat = items.filter((p) => fields.itemFilters.some((f) => f.presetId === p.id)).length;
                  const active = activeGroup === group.key;
                  return (
                    // Label + contador en su propia fila ordenada -- antes, con labels
                    // largos ("Pergaminos Encantadores", "Materiales de Entrenamiento") +
                    // whitespace-nowrap + shrink-0 forzado tambien en desktop, el texto
                    // nunca se achicaba para entrar en la columna fija de 180px y terminaba
                    // desbordando por encima del buscador de al lado (reporte del dueño,
                    // nov 2026: "se sobre pasan las letras y numero"). lg:shrink revierte
                    // el shrink-0 (que SI hace falta en movil, fila con scroll horizontal)
                    // para que en desktop el boton respete el ancho de la columna y el
                    // label trunque con "..." en vez de desbordar; el contador queda
                    // shrink-0 para no perderlo nunca.
                    <button
                      key={group.key}
                      type="button"
                      onClick={() => {
                        setActiveGroup(group.key);
                        setCategorySearch("");
                        setExpandedPresetId(null);
                      }}
                      title={group.label}
                      className={`flex w-auto min-w-0 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-medium transition lg:w-full lg:shrink lg:justify-between ${
                        active ? "bg-accent-soft text-accent" : "text-text-dim hover:bg-surface-hover hover:text-text"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-1.5">
                        <CategoryTypeIcon category={group.icon} className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{group.label}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-1">
                        <span className={active ? "text-accent" : "text-text-dim"}>{items.length}</span>
                        {selectedInCat > 0 && (
                          <span className="flex h-3.5 min-w-3.5 shrink-0 items-center justify-center rounded-full bg-accent px-1 text-[9px] text-accent-ink">
                            {selectedInCat}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex min-w-0 flex-col gap-3">
                <div className="flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1.5 transition focus-within:border-accent">
                  <SearchIcon />
                  <input
                    type="text"
                    value={categorySearch}
                    onChange={(e) => setCategorySearch(e.target.value)}
                    placeholder={t("searchInCategoryPlaceholder", {
                      category: groups.find((g) => g.key === activeGroup)?.label ?? "",
                    })}
                    className="w-full min-w-0 bg-transparent text-xs text-text outline-none placeholder:text-text-dim"
                  />
                </div>

                {(() => {
                  const term = categorySearch.trim().toLowerCase();
                  const activeItems = localizedPresets
                    .filter((p) => groupKeyOf(p) === activeGroup)
                    .filter((p) => !term || presetMatchesSearch(p, term));
                  return renderItemIconGrid(activeItems);
                })()}
              </div>
            </div>
          ) : (
            <div className="flex max-h-96 flex-col gap-3 overflow-y-auto rounded-xl border border-line bg-bg p-3">
              {localizedPresets.length === 0 ? (
                <p className="px-3 py-4 text-center text-sm text-text-dim">{t("noPresetMatches")}</p>
              ) : (
                localizedPresets.map(renderPresetTiles)
              )}
            </div>
          )}
        </PrimaryFilterFrame>
        )}

        {/* Pagina de Recursos (categories=[], showResourceFilter=true): el filtro de
            recurso de cuenta ES el filtro principal, siempre activo -- ver comentario
            de showResourceFilter en la firma del componente. Grilla de iconos (uno por
            recurso, seleccion individual o conjunta) en vez del <select> de un solo
            recurso a la vez -- pedido explicito del dueño, nov 2026: "los recursos
            dividelos con sus respectivos iconos para que se puedan seleccionar
            individualmente o conjuntamente... que el limite sea 10M" (antes tope
            5,000,000 vía el slider unico de abajo). */}
        {showResourceFilter && (
          <PrimaryFilterFrame title={resourceSectionTitle ?? ""} hint={resourceSectionHint}>
            <div className="flex flex-wrap gap-2">
              {resources.map((r) => {
                const selected = fields.resourceFilters.some((f) => f.type === r.code);
                const Icon = RESOURCE_ICON[r.code];
                return (
                  <RarityTile
                    key={r.code}
                    icon={Icon ? <Icon className="h-7 w-7" /> : <ResourcesNavIcon className="h-7 w-7" />}
                    label={r.label}
                    showCaptionAlways
                    selected={selected}
                    onToggle={() => toggleResource(r.code)}
                    quantityLabel={t("minAmount")}
                  />
                );
              })}
            </div>
            {fields.resourceFilters.length > 0 && (
              <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4">
                {fields.resourceFilters.map((f) => {
                  const label = resources.find((r) => r.code === f.type)?.label ?? f.type;
                  const Icon = RESOURCE_ICON[f.type];
                  return (
                    <div key={f.type} className="flex items-center gap-3">
                      <span className="flex min-w-0 shrink-0 items-center gap-1.5 text-xs font-medium text-text sm:w-36">
                        {Icon && <Icon className="h-4 w-4 shrink-0 text-accent" />}
                        <span className="truncate">{label}</span>
                      </span>
                      <div className="min-w-0 flex-1">
                        <SingleRangeSlider
                          label={t("minAmount")}
                          min={0}
                          max={10000000}
                          step={100000}
                          value={f.min}
                          onChange={(v) => setResourceMin(f.type, v)}
                          format={(v) => v.toLocaleString("es")}
                          openEnded
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleResource(f.type)}
                        aria-label={t("removeFilter")}
                        title={t("removeFilter")}
                        className="shrink-0 rounded-md border border-line p-1.5 text-text-dim transition hover:border-epic hover:text-epic"
                      >
                        <CloseIcon />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </PrimaryFilterFrame>
        )}

        {/* Tira de "Seleccionados" + boton Buscar lado a lado (concepto de diseno
            elegido, nov 2026) -- nunca hay que bajar mas alla de esto para buscar. La
            pagina de Recursos (sin items para elegir) se queda con el boton solo, a todo
            el ancho, como antes. */}
        {categories.length > 0 ? (
          <div className="flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-end sm:gap-5">
            <div className="min-w-0 flex-1">{selectedStrip}</div>
            {/* Bug real (dic 2026, reportado por el dueño con captura): sin un max-width
                aca, el texto largo de searchingHint ("Checks ALL candidates...") empujaba
                el ancho "natural" de este bloque hacia arriba -- al tener shrink-0, el
                flex nunca lo dejaba angostarse de ese ancho, asi que le robaba casi todo
                el espacio a selectedStrip (el de al lado, que SI se puede angostar), y el
                texto de "Selected" terminaba una palabra por linea. Con un tope de ancho
                real, el hint envuelve adentro de su propia columna en vez de ensanchar
                todo el bloque. */}
            <div className="shrink-0 sm:max-w-xs">{searchBlock}</div>
          </div>
        ) : (
          <div className="border-t border-line pt-6">{searchBlock}</div>
        )}

      <div className="flex flex-col gap-4">
      {recentJobs.length > 0 && (
        <section className="rounded-2xl border border-line bg-surface px-5 py-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-sm text-text">{t("recentSearchesTitle")}</h2>
            {recentJobs.length > 2 && (
              <button
                type="button"
                onClick={() => setShowAllRecent(true)}
                className="text-xs text-accent transition hover:underline"
              >
                {t("viewAllRecent", { count: recentJobs.length })}
              </button>
            )}
          </div>
          <div className="mt-2 flex flex-col gap-0.5">
            {recentJobs.slice(0, 2).map((job) => (
              <RecentJobRow key={job.jobId} job={job} presets={localizedPresets} t={t} onSelect={viewJob} />
            ))}
          </div>
        </section>
      )}

      {showAllRecent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60" onClick={() => setShowAllRecent(false)} />
          <div className="relative z-10 flex max-h-[80vh] w-full max-w-md flex-col rounded-2xl border border-line bg-surface">
            <div className="flex shrink-0 items-center justify-between border-b border-line px-5 py-4">
              <h2 className="font-display text-base text-text">{t("recentSearchesTitle")}</h2>
              <button
                type="button"
                onClick={() => setShowAllRecent(false)}
                aria-label={t("close")}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-text-dim transition hover:bg-surface-hover hover:text-text"
              >
                <CloseIcon />
              </button>
            </div>
            <div className="flex flex-col gap-0.5 overflow-y-auto p-2">
              {recentJobs.map((job) => (
                <RecentJobRow
                  key={job.jobId}
                  job={job}
                  presets={localizedPresets}
                  t={t}
                  onSelect={(jobId) => {
                    setShowAllRecent(false);
                    viewJob(jobId);
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {paywalled && (
        <div className="rounded-2xl border border-new bg-new-soft px-6 py-5 text-sm text-text">
          {t("paywallText")}{" "}
          <Link href="/cuenta" className="text-accent hover:underline">
            {t("paywallCta")}
          </Link>{" "}
          {t("paywallSuffix")}
        </div>
      )}

      {searching && !matches && (
        <section className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-accent/50 bg-surface px-6 py-14 text-center">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-accent border-t-transparent" />
          <p className="text-sm text-text">{t("searchingTitle")}</p>
          <p className="text-xs text-text-dim">{t("searchingHint")}</p>
        </section>
      )}

      {!matches && !paywalled && !searching && (
        <section className="rounded-2xl border border-dashed border-line bg-surface px-6 py-14 text-center">
          <p className="text-sm text-text-dim">{t("resultsPlaceholder")}</p>
        </section>
      )}

      {matches && sortedMatches && (
        <section className="rounded-2xl border border-line bg-surface">
          <div className="flex flex-col gap-3 border-b border-line px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <UsersIcon className="h-4.5 w-4.5 text-accent" />
              <h2 className="font-display text-xl text-text">{t("results")}</h2>
              <span className="rounded-full border border-line bg-bg px-2.5 py-0.5 font-data text-xs text-text-dim tabular">
                {matches.length}
              </span>
              {searchMeta && (
                <span className="flex items-center gap-1.5 text-xs text-text-dim">
                  {searching && <span className="h-3 w-3 animate-spin rounded-full border-2 border-accent border-t-transparent" />}
                  {t("resultsMeta", { checked: searchMeta.checked, total: searchMeta.candidatesFound })}
                </span>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <div className="relative">
                <select
                  value={sortKey}
                  onChange={(e) => setSortKey(e.target.value as SortKey)}
                  className="appearance-none rounded-lg border border-line bg-bg py-2 pl-3 pr-8 text-xs text-text outline-none transition focus:border-accent"
                >
                  <option value="newest">{t("sortNewest")}</option>
                  <option value="price-asc">{t("sortPriceAsc")}</option>
                  <option value="price-desc">{t("sortPriceDesc")}</option>
                  <option value="power-desc">{t("sortPowerDesc")}</option>
                  <option value="level-desc">{t("sortLevelDesc")}</option>
                </select>
                <ChevronDownIcon className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-text-dim" />
              </div>
              <div className="flex items-center gap-0.5 rounded-lg border border-line p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  aria-label={t("viewList")}
                  className={`flex h-7 w-7 items-center justify-center rounded transition ${
                    viewMode === "list" ? "bg-accent-soft text-accent" : "text-text-dim hover:text-text"
                  }`}
                >
                  <ListViewIcon />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-label={t("viewGrid")}
                  className={`flex h-7 w-7 items-center justify-center rounded transition ${
                    viewMode === "grid" ? "bg-accent-soft text-accent" : "text-text-dim hover:text-text"
                  }`}
                >
                  <GridViewIcon />
                </button>
              </div>
            </div>
          </div>

          {searching && <p className="px-6 pt-3 text-xs text-accent">{t("searchingInlineHint")}</p>}
          {!searching && searchMeta && searchMeta.checked < searchMeta.candidatesFound && (
            <p className="px-6 pt-3 text-xs text-text-dim">{t("resultsMetaHint")}</p>
          )}

          {sortedMatches.length === 0 ? (
            <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
              <p className="text-sm text-text-dim">{searching ? t("searchingNoMatchesYet") : t("noMatches")}</p>
              {!searching && (
                <div>
                  <button
                    type="button"
                    onClick={saveAlert}
                    disabled={savingAlert || alertSaved}
                    className="rounded-full border border-line bg-bg px-4 py-2 text-sm text-text-dim transition hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {alertSaved ? t("activateAlertSaved") : savingAlert ? t("activateAlertSaving") : t("activateAlert")}
                  </button>
                  {alertError && <p className="mt-2 text-xs text-new">{t("activateAlertError")}</p>}
                </div>
              )}
            </div>
          ) : (
            <ResultsList
              items={sortedMatches}
              getKey={(m) => m.id}
              containerClassName={
                viewMode === "grid"
                  ? "grid grid-cols-1 gap-3 px-6 py-5 sm:grid-cols-2 xl:grid-cols-3"
                  : "flex flex-col gap-3 px-6 py-5"
              }
              renderCard={(m) => (
                <MatchCard
                  m={m}
                  variant={viewMode}
                  expanded={expandedIds.has(m.id)}
                  onToggle={() => toggleExpanded(m.id)}
                  t={t}
                />
              )}
              renderCompactRow={(m) => (
                <CompactMatchRow
                  clase={m.clase}
                  nivel={m.nivel}
                  servidor={m.servidor}
                  poder={m.poder}
                  precioUsd={m.precio_usd}
                  url={m.url}
                  classLabel={CLASS_LABELS[m.clase] ?? m.clase}
                  levelAbbrev={t("levelAbbrev")}
                  viewLabel={t("viewAccount")}
                />
              )}
              viewMoreLabel={t("viewMoreResults", { count: sortedMatches.length })}
              modalTitle={t("allResultsTitle")}
              closeLabel={t("close")}
            />
          )}
        </section>
      )}
      </div>
      </div>
    </div>
  );
}
