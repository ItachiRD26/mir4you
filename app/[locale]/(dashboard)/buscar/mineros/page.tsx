"use client";

import { useTranslations } from "next-intl";
import { useMemo, useRef, useState } from "react";
import {
  AccountAvatar,
  ArrowRightIcon,
  CLASS_LABELS,
  CompactMatchRow,
  ExternalLinkIcon,
  ItemSlot,
  LockIcon,
  PowerIcon,
  RESOURCE_LABELS,
  SearchIcon,
  SlidersIcon,
  StopIcon,
  UsersIcon,
} from "@/app/shared";
import { Link } from "@/i18n/navigation";
import FavoriteButton from "@/app/FavoriteButton";
import ResultsList from "@/app/ResultsList";
import { useSubscribed } from "@/app/SubscriptionContext";
import { FARMING_STAT_DEFS } from "@/lib/farmingStats";
import { GRADE_OPTIONS } from "@/lib/presets";
import { FARMING_STAT_ICON, MiningSpeedIcon } from "@/app/FarmingStatIcons";
import { PvpPotentialIcon } from "@/app/PvpStatIcons";
import { SingleRangeSlider, DualRangeSlider } from "@/app/RangeSlider";
import { LevelRankIcon, ResourcesNavIcon } from "@/app/CategoryIcons";
import type { CombatStats, GearPiece, MatchItem, PotentialInfo } from "@/lib/types";

interface FarmingStatFilterField {
  key: string;
  min: number;
}

interface BuildingFilterField {
  key: string;
  min: number;
}

interface MinerosCriteriaFields {
  levelMin: number;
  levelMax: number;
  minPriceUsd: number;
  maxPriceUsd: number;
  minPowerScore: number;
  minHuntingPotential: number;
  farmingStatFilters: FarmingStatFilterField[];
  buildingFilters: BuildingFilterField[];
  spiritTreasureMinQuantity: number;
  spiritTreasureGrade: string;
}

interface MinerosMatch {
  id: string;
  url: string;
  nivel: number;
  clase: number;
  servidor: string;
  precio_usd: number;
  poder: number;
  stats: CombatStats;
  potential: PotentialInfo;
  farmingStats: Record<string, number>;
  buildingLevels: Record<string, number>;
  tesoroEspiritu: MatchItem[];
  recursos: Record<string, number>;
  equipo: GearPiece[];
}

const DEFAULT_FIELDS: MinerosCriteriaFields = {
  levelMin: 1,
  levelMax: 200,
  minPriceUsd: 5,
  maxPriceUsd: 50,
  minPowerScore: 0,
  minHuntingPotential: 0,
  farmingStatFilters: [],
  buildingFilters: [],
  spiritTreasureMinQuantity: 0,
  spiritTreasureGrade: "",
};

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

function PotentialBar({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between text-xs text-text-dim">
        <span>{label}</span>
        <span className="font-data tabular">
          {value}/{max}
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function MinerosResultCard({ m, t }: { m: MinerosMatch; t: ReturnType<typeof useTranslations> }) {
  const farmingEntries = Object.entries(m.farmingStats);
  const recursoEntries = Object.entries(m.recursos).filter(([, v]) => v > 0);
  const buildingEntries = Object.entries(m.buildingLevels);
  const classLabel = CLASS_LABELS[m.clase] ?? m.clase;

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-line bg-bg p-4 transition hover:border-accent/50">
      <div className="flex flex-wrap items-center gap-3">
        <AccountAvatar clase={m.clase} powerScore={m.poder} size={52} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-text">
            {t("levelAbbrev")} {m.nivel} · {classLabel}
          </p>
          <p className="text-xs text-text-dim">{m.servidor || "—"}</p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <p className="font-data text-lg text-accent tabular">${m.precio_usd.toFixed(2)}</p>
          <div className="flex items-center gap-2">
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
      </div>

      {m.equipo.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {m.equipo.slice(0, 7).map((g, i) => (
            <ItemSlot key={`${m.id}-gear-${i}`} iconUrl={g.icono} label={g.nombre} grade={g.grado} />
          ))}
        </div>
      )}

      {buildingEntries.length > 0 && (
        <div className="border-t border-line pt-3">
          <span className="text-[11px] text-text-dim">{t("buildingsLabel")}</span>
          <div className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-1 sm:grid-cols-5">
            {buildingEntries.map(([key, level]) => (
              <div key={key} className="flex items-baseline justify-between gap-1 text-xs">
                <span className="truncate text-text-dim">{t(`stat.${key}`)}</span>
                <span className="font-data text-text tabular">{level}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="border-t border-line pt-3">
        <StatCell icon={<PowerIcon />} label={t("powerLabel")} value={m.poder.toLocaleString("es")} />
      </div>

      <div className="border-t border-line pt-3 sm:w-1/3">
        <PotentialBar value={m.potential.hunting} max={m.potential.huntingMax || 294} label={t("huntingPotentialLabel")} />
      </div>

      {m.tesoroEspiritu.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 border-t border-line pt-3">
          <span className="text-[11px] text-text-dim">{t("spiritTreasureLabel")}</span>
          {m.tesoroEspiritu.slice(0, 8).map((it, i) => (
            <ItemSlot key={`${m.id}-st-${i}`} iconUrl={it.icono} label={`${it.nombre} x${it.cantidad}`} grade={it.grado} />
          ))}
        </div>
      )}

      {recursoEntries.length > 0 && (
        <div className="flex flex-wrap gap-1.5 border-t border-line pt-3">
          {recursoEntries.map(([key, value]) => (
            <span key={key} className="rounded-full border border-line bg-surface px-2.5 py-1 text-xs text-text-dim">
              {RESOURCE_LABELS[key] ?? key}: <span className="font-data text-text tabular">{value.toLocaleString("es")}</span>
            </span>
          ))}
        </div>
      )}

      {farmingEntries.length > 0 && (
        <div className="flex flex-wrap gap-1.5 border-t border-line pt-3">
          {farmingEntries.map(([key, value]) => (
            <span key={key} className="rounded-full border border-line bg-surface px-2.5 py-1 text-xs text-text-dim">
              {t(`stat.${key}`)}: <span className="font-data text-text tabular">{value}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function farmingSliderGradient(pct: number) {
  return { background: `linear-gradient(to right, var(--accent) ${pct}%, var(--line) ${pct}%)` };
}

// Una fila por stat de farmeo: icono + nombre + slider propio, siempre visible (0 = sin
// filtrar) -- mismo tratamiento exacto que PvpStatRow en buscar/pvp/page.tsx, pero sin
// insignia modificadora (ningun stat de farmeo tiene pareja Aumento/Reduccion).
// Tope por defecto 5000 (no 100) -- todos estos son "X Boost/Reduction/Chance" (son %,
// confirmado contra capturas reales del dueño: "194.54%", "154.62%", etc; 5000 es lo que
// pidio el dueño: "los que son % que sea maximo 5k%"), salvo maxVigorBoost que pasa su
// propio max mas arriba (es tiempo en segundos, confirmado real: "0 s", no un %) y
// Potencial de Caza (cuenta cruda tipo Potencial PvP, tambien sin %). El "%"/"s" al lado
// del recuadro distingue visualmente cada tipo -- pedido explicito del dueño: "haz que
// los stats que no son % se distingan de los que si son %".
function FarmingStatRow({
  Icon,
  label,
  value,
  max = 5000,
  unit = "%",
  onChange,
}: {
  Icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  max?: number;
  unit?: string;
  onChange: (v: number) => void;
}) {
  const safeValue = Math.min(Math.max(value, 0), max);
  const pct = (safeValue / max) * 100;
  return (
    <div className="flex items-start gap-2.5 rounded-lg px-1 py-1.5 transition hover:bg-surface-hover">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-bg">
        <Icon className={`h-4.5 w-4.5 ${value > 0 ? "text-accent" : "text-text-dim"}`} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="line-clamp-2 w-[165px] text-xs leading-tight text-text" title={label}>
          {label}
        </span>
        <div className="flex items-center gap-2">
          <input
            type="range"
            aria-label={label}
            min={0}
            max={max}
            step={1}
            value={safeValue}
            onChange={(e) => onChange(Number(e.target.value))}
            style={farmingSliderGradient(pct)}
            className="range-filled min-w-0 flex-1"
          />
          <div className="flex shrink-0 items-center gap-1">
            <input
              type="number"
              inputMode="numeric"
              aria-label={`${label} (valor)`}
              min={0}
              value={value || ""}
              placeholder="0"
              onChange={(e) => {
                const n = Number(e.target.value);
                onChange(Number.isNaN(n) ? 0 : Math.max(0, n));
              }}
              className="w-14 shrink-0 rounded-md border border-line bg-bg px-1 py-1 text-center font-data text-xs font-semibold text-text tabular outline-none transition focus:border-accent [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
            {unit && <span className="text-xs font-semibold text-text-dim">{unit}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BuscarMinerosPage() {
  const t = useTranslations("BuscarMineros");
  const subscribed = useSubscribed();
  const [fields, setFields] = useState<MinerosCriteriaFields>(DEFAULT_FIELDS);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paywalled, setPaywalled] = useState(false);
  const [matches, setMatches] = useState<MinerosMatch[] | null>(null);
  const [searchMeta, setSearchMeta] = useState<{ candidatesFound: number; checked: number } | null>(null);
  const [cancelled, setCancelled] = useState(false);
  const [statSearch, setStatSearch] = useState("");
  const [savingAlert, setSavingAlert] = useState(false);
  const [alertSaved, setAlertSaved] = useState(false);
  const [alertError, setAlertError] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  function update<K extends keyof MinerosCriteriaFields>(key: K, value: MinerosCriteriaFields[K]) {
    setFields((prev) => ({ ...prev, [key]: value }));
  }

  // Un solo helper en vez de toggle+update separados -- mismo criterio que PvP
  // (setAdvancedStatMin en buscar/pvp/page.tsx): cada fila de la lista plana no tiene
  // checkbox, el slider en 0 YA ES "sin filtrar".
  function setFarmingStatMin(key: string, min: number) {
    setFields((prev) => {
      if (min <= 0) {
        return { ...prev, farmingStatFilters: prev.farmingStatFilters.filter((f) => f.key !== key) };
      }
      const exists = prev.farmingStatFilters.some((f) => f.key === key);
      return {
        ...prev,
        farmingStatFilters: exists
          ? prev.farmingStatFilters.map((f) => (f.key === key ? { ...f, min } : f))
          : [...prev.farmingStatFilters, { key, min }],
      };
    });
  }

  // Conquista se redujo a un solo edificio (Mina, ver JSX de abajo) -- un helper directo
  // en vez de toggle+update separados, mismo criterio que setFarmingStatMin.
  const mineLevel = fields.buildingFilters.find((f) => f.key === "mine")?.min ?? 0;
  function setMineLevel(min: number) {
    setFields((prev) => ({
      ...prev,
      buildingFilters: min <= 0 ? [] : [{ key: "mine", min }],
    }));
  }

  function clearFilters() {
    setFields(DEFAULT_FIELDS);
    setMatches(null);
    setSearchMeta(null);
  }

  function stopSearch() {
    abortControllerRef.current?.abort();
  }

  async function runSearch() {
    setSearching(true);
    setError(null);
    setCancelled(false);
    setPaywalled(false);
    const controller = new AbortController();
    abortControllerRef.current = controller;
    try {
      const res = await fetch("/api/search/mineros", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, wemixFallbackUsd: 0.26 }),
        signal: controller.signal,
      });
      const data = await res.json();
      if (res.status === 402) {
        setPaywalled(true);
        return;
      }
      if (!res.ok) throw new Error(data.error ?? t("errorGeneric"));
      setMatches(data.matches);
      setSearchMeta({ candidatesFound: data.candidatesFound, checked: data.checked });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setCancelled(true);
      } else {
        setError(err instanceof Error ? err.message : String(err));
      }
    } finally {
      setSearching(false);
      abortControllerRef.current = null;
    }
  }

  async function saveAlert() {
    setSavingAlert(true);
    setAlertError(false);
    try {
      const res = await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category: "mineros", name: t("title"), criteria: { ...fields, wemixFallbackUsd: 0.26 } }),
      });
      if (!res.ok) throw new Error("No se pudo guardar la alerta");
      setAlertSaved(true);
    } catch {
      setAlertError(true);
    } finally {
      setSavingAlert(false);
    }
  }

  // Lista plana filtrada por el buscador de texto -- los 16 stats de farmeo en el orden
  // de lib/farmingStats.ts + Potencial de Caza al final (meta-stat, no un stat de farmeo
  // puntual, mismo criterio que Potencial PvP en buscar/pvp/page.tsx).
  const farmingStatRows = useMemo(() => {
    const term = statSearch.trim().toLowerCase();
    const rows: React.ReactNode[] = [];
    for (const def of FARMING_STAT_DEFS) {
      const label = t(`stat.${def.key}`);
      if (term && !label.toLowerCase().includes(term)) continue;
      const filter = fields.farmingStatFilters.find((f) => f.key === def.key);
      rows.push(
        <FarmingStatRow
          key={def.key}
          Icon={FARMING_STAT_ICON[def.key]}
          label={label}
          value={filter?.min ?? 0}
          max={def.key === "maxVigorBoost" ? 20000 : undefined}
          unit={def.key === "maxVigorBoost" ? "s" : "%"}
          onChange={(v) => setFarmingStatMin(def.key, v)}
        />,
      );
    }
    const huntingLabel = t("minHuntingPotential");
    if (!term || huntingLabel.toLowerCase().includes(term)) {
      rows.push(
        <FarmingStatRow
          key="huntingPotential"
          Icon={PvpPotentialIcon}
          label={huntingLabel}
          value={fields.minHuntingPotential}
          max={294}
          unit=""
          onChange={(v) => update("minHuntingPotential", v)}
        />,
      );
    }
    return rows;
  }, [statSearch, fields, t]);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-5 py-6 sm:py-8">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
        <section className="rounded-2xl border border-line bg-surface px-5 py-5">
          <h2 className="flex items-center gap-2 font-display text-base text-text">
            <SlidersIcon className="h-4.5 w-4.5 text-accent" />
            {t("filtersTitle")}
          </h2>
          <p className="mt-1 text-xs text-text-dim">{t("whatToSearchHint")}</p>

          {/* Lista plana de stats de farmeo, uno por fila con icono + slider propio --
              mismo tratamiento que PvP (pedido explicito del dueño, nov 2026: "haz algo
              similar con los mineros... es practicamente lo mismo que pvp... stats de
              optencion de recursos y reduccion de tiempos de recoleccion"). Potencial de
              Caza cierra la lista, mismo criterio que Potencial PvP en la pagina de PvP
              (resumen/meta-stat, no un stat de farmeo puntual). Materiales y stats de
              combate NO estan aca -- pedido explicito del dueño: "en los mineros solo
              stats, no necesitan materiales ni stats de combate". */}
          <div className="mt-3 flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-text">{t("advancedStatsTitle")}</span>
            <p className="text-xs text-text-dim">{t("advancedStatsHint")}</p>
            <div className="mt-1 flex items-center gap-2 rounded-lg border border-line bg-bg px-3 py-2 transition focus-within:border-accent">
              <SearchIcon />
              <input
                type="text"
                value={statSearch}
                onChange={(e) => setStatSearch(e.target.value)}
                placeholder={t("advancedStatsSearchPlaceholder")}
                className="w-full bg-transparent text-sm text-text outline-none placeholder:text-text-dim"
              />
            </div>
            {farmingStatRows.length === 0 ? (
              <p className="px-1 py-4 text-center text-sm text-text-dim">{t("advancedStatsNoMatches")}</p>
            ) : (
              <div className="mt-1 grid grid-cols-1 gap-x-4 sm:grid-cols-2">{farmingStatRows}</div>
            )}
          </div>

          {/* Tesoro de Espiritu -- pedido explicito del dueño: "saber cuantos tesoros de
              espiritu... tiene la cuenta y de que grado" (reemplaza la vieja exigencia de
              materiales de crafteo). Grado + cantidad minima, no una lista de tiles por
              grado como el resto de la app: es UN filtro puntual, no un picker de
              catalogo completo. */}
          <div className="mt-4 flex flex-col gap-2 border-t border-line pt-4">
            <span className="text-xs font-medium text-text">{t("spiritTreasureSectionTitle")}</span>
            <div className="flex flex-wrap items-end gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-text-dim">{t("spiritTreasureGradeLabel")}</span>
                <select
                  value={fields.spiritTreasureGrade}
                  onChange={(e) => update("spiritTreasureGrade", e.target.value)}
                  className="rounded-lg border border-line bg-bg px-3 py-2 text-sm text-text outline-none transition focus:border-accent"
                >
                  <option value="">{t("spiritTreasureGradeAny")}</option>
                  {GRADE_OPTIONS.map((g) => (
                    <option key={g.code} value={g.code}>
                      {g.label}
                    </option>
                  ))}
                </select>
              </label>
              <div className="min-w-[220px] flex-1">
                <SingleRangeSlider
                  label={t("minQuantity")}
                  min={0}
                  max={10000}
                  step={100}
                  value={fields.spiritTreasureMinQuantity}
                  onChange={(v) => update("spiritTreasureMinQuantity", v)}
                  format={(v) => v.toLocaleString("es")}
                  openEnded
                />
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4">
            <div className="flex items-center gap-2">
              {!subscribed ? (
                <button
                  type="button"
                  onClick={() => setPaywalled(true)}
                  title={t("needsPremiumTooltip")}
                  className="flex flex-1 cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-line bg-bg px-5 py-3 text-sm font-semibold text-text-dim opacity-60 transition hover:opacity-80"
                >
                  <LockIcon />
                  {t("needsPremiumButton")}
                </button>
              ) : searching ? (
                <button
                  type="button"
                  onClick={stopSearch}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-epic bg-epic-soft px-5 py-3 text-sm font-semibold text-epic transition hover:bg-epic hover:text-bg"
                >
                  <StopIcon />
                  {t("stopSearch")}
                </button>
              ) : (
                <button
                  onClick={runSearch}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-accent-ink transition hover:brightness-110"
                >
                  <SearchIcon className="shrink-0" />
                  {t("search")}
                  <ArrowRightIcon />
                </button>
              )}
              <button
                type="button"
                onClick={clearFilters}
                disabled={searching}
                className="shrink-0 rounded-xl border border-line px-4 py-3 text-sm text-text-dim transition hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-50"
              >
                {t("clearFilters")}
              </button>
            </div>
            {searching && <span className="text-center text-xs text-text-dim">{t("searchingHint")}</span>}
            {cancelled && !searching && <span className="text-center text-xs text-text-dim">{t("searchCancelled")}</span>}
            {error && <span className="text-center text-sm text-epic">{error}</span>}
          </div>
        </section>

        <div className="flex flex-col gap-4 lg:sticky lg:top-20">
          {/* Precio/Poder/Nivel + Conquista -- antes cajas de numero arriba del todo y
              Conquista como el filtro principal de la columna izquierda; pedido
              explicito del dueño, nov 2026: "la conquista ponla a la derecha junto con
              los filtros de poder precio etc". Mismo tratamiento chico/compacto que ya
              usa la pagina de PvP para estos mismos campos. */}
          <section className="flex flex-col gap-4 rounded-2xl border border-line bg-surface px-5 py-5">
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
              max={500000}
              step={5000}
              value={fields.minPowerScore}
              onChange={(v) => update("minPowerScore", v)}
              format={(v) => v.toLocaleString("es")}
              openEnded
            />
            {/* Conquista: antes el picker generico de los 10 edificios (Mina, Forja,
                Torre de Conquista, etc); pedido explicito del dueño, nov 2026: "en
                niveles de conquista solo pon la mina y un selector igual al rango de
                precio" -- la Mina es el unico edificio que de verdad importa para
                Mineros, el resto se saca. Tope en 29 (lo que el dueño recuerda, "creo
                que es 29") -- no confirmado contra datos reales, openEnded por si el
                nivel real llega mas alto. */}
            <div className="border-t border-line pt-4">
              <SingleRangeSlider
                icon={<MiningSpeedIcon className="h-3 w-3 shrink-0" />}
                label={t("stat.mine")}
                min={0}
                max={29}
                step={1}
                value={mineLevel}
                onChange={setMineLevel}
                format={(v) => String(v)}
                openEnded
              />
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-surface px-5 py-5">
            <h2 className="font-display text-sm text-text">{t("resultsCountTitle")}</h2>
            {matches ? (
              <>
                <p className="mt-2 font-data text-3xl text-accent tabular">{matches.length}</p>
                {searchMeta && (
                  <p className="mt-2 text-xs text-text-dim">{t("resultsMeta", { checked: searchMeta.checked, total: searchMeta.candidatesFound })}</p>
                )}
              </>
            ) : (
              <p className="mt-2 text-xs text-text-dim">{t("resultsCountBeforeSearch")}</p>
            )}
          </section>
        </div>
      </div>

      {paywalled && (
        <div className="rounded-2xl border border-new bg-new-soft px-6 py-5 text-sm text-text">
          {t("paywallText")}{" "}
          <Link href="/cuenta" className="text-accent hover:underline">
            {t("paywallCta")}
          </Link>{" "}
          {t("paywallSuffix")}
        </div>
      )}

      {matches && (
        <section className="rounded-2xl border border-line bg-surface">
          <div className="flex items-center gap-2 border-b border-line px-6 py-4">
            <UsersIcon className="h-4.5 w-4.5 text-accent" />
            <h2 className="font-display text-xl text-text">{t("results")}</h2>
            <span className="rounded-full border border-line bg-bg px-2.5 py-0.5 font-data text-xs text-text-dim tabular">{matches.length}</span>
          </div>

          {matches.length === 0 ? (
            <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
              <p className="text-sm text-text-dim">{t("noMatches")}</p>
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
            </div>
          ) : (
            <ResultsList
              items={matches}
              getKey={(m) => m.id}
              containerClassName="flex flex-col gap-3 px-6 py-5"
              renderCard={(m) => <MinerosResultCard m={m} t={t} />}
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
              viewMoreLabel={t("viewMoreResults", { count: matches.length })}
              modalTitle={t("allResultsTitle")}
              closeLabel={t("close")}
            />
          )}
        </section>
      )}
    </div>
  );
}
