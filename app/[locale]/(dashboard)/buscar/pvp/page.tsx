"use client";

import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AccountAvatar,
  ArrowRightIcon,
  CLASS_LABELS,
  CompactMatchRow,
  ExternalLinkIcon,
  ItemSlot,
  LockIcon,
  PowerIcon,
  SearchIcon,
  SlidersIcon,
  StopIcon,
  UsersIcon,
} from "@/app/shared";
import { Link } from "@/i18n/navigation";
import FavoriteButton from "@/app/FavoriteButton";
import ResultsList from "@/app/ResultsList";
import { useSubscribed } from "@/app/SubscriptionContext";
import { CLASS_OPTIONS, REGION_OPTIONS } from "@/lib/presets";
import { ADVANCED_STAT_DEFS } from "@/lib/pvpStats";
import type { CombatStats, GearPiece, PotentialInfo } from "@/lib/types";
import {
  CodexIcon,
  HpIcon,
  MpIcon,
  PhysAtkIcon,
  PhysDefIcon,
  PvpPotentialIcon,
  SpellAtkIcon,
  SpellDefIcon,
  STAT_ICON_DEF,
  StatModifierBadge,
  type StatModifier,
} from "@/app/PvpStatIcons";
import { SingleRangeSlider, DualRangeSlider } from "@/app/RangeSlider";
import { LevelRankIcon, ResourcesNavIcon } from "@/app/CategoryIcons";

interface AdvancedStatFilterField {
  key: string;
  min: number;
}

interface PvpCriteriaFields {
  levelMin: number;
  levelMax: number;
  classId: number;
  region: string;
  minPriceUsd: number;
  maxPriceUsd: number;
  minPowerScore: number;
  minHp: number;
  minMp: number;
  minPhysAtk: number;
  minSpellAtk: number;
  minPhysDef: number;
  minSpellDef: number;
  minPvpPotential: number;
  minCodex: number;
  advancedStatFilters: AdvancedStatFilterField[];
}

interface PvpMatch {
  id: string;
  url: string;
  nivel: number;
  clase: number;
  servidor: string;
  precio_usd: number;
  poder: number;
  stats: CombatStats;
  potential: PotentialInfo;
  codexTotal: number;
  advancedStats: Record<string, number>;
  equipo: GearPiece[];
}

const DEFAULT_FIELDS: PvpCriteriaFields = {
  levelMin: 1,
  levelMax: 200,
  classId: 0,
  region: "",
  minPriceUsd: 5,
  maxPriceUsd: 100,
  minPowerScore: 100000,
  minHp: 0,
  minMp: 0,
  minPhysAtk: 0,
  minSpellAtk: 0,
  minPhysDef: 0,
  minSpellDef: 0,
  minPvpPotential: 0,
  minCodex: 0,
  advancedStatFilters: [],
};

// nft/character/stats devuelve estos valores en formatos bien distintos ("293.7%",
// "5,030", "1,778sec", ver parseStatNumber en lib/pvpStats.ts). Confirmado contra
// capturas reales que mando el dueño (nov 2026, pantalla de stats del personaje): PS/PM/
// Ataque Fisico/Magico/Defensa Fisica/Magica/Precision/Evasion/Critico/Eva. de Critico/
// Precision y Evasion contra monstruos/Vida son puntos crudos sin "%" ("2,812", "1,727",
// "74", "5", etc) -- el resto del catalogo (todos los "Aumento/Reduccion/Exito/
// Resistencia de X", incluido Poder Antidemonios: "41.5%") SI son %. La correccion mas
// importante sobre la primera vuelta (que asumia por el patron del nombre, no por dato
// real): Critico/Eva. de Critico/Precision y Evasion contra monstruos resultaron ser
// crudos (no %), y Poder Antidemonios resulto ser % (no crudo) -- exactamente al reves de
// lo que parecia por el nombre.
const RAW_VALUE_STAT_KEYS = new Set(["accuracy", "evasion", "crit", "critEva", "monsterAccuracyBoost", "monsterEvaBoost", "life"]);
// Tope de los % -- pedido explicito del dueño: "los que son % que sea maximo 5k%".
const PERCENT_STAT_MAX = 5000;
const RAW_STAT_MAX = 20000;

// Grilla de checkboxes que se ajusta al ancho (sin scroll horizontal) -- reemplaza el
// ChipRow de scroll lateral de antes (pedido explicito del dueño, nov 2026: "eso esta
// malo pon como lo tienes en materiales asi en check boxes, optimiza el espacio" -- el
// scroll horizontal mostraba la barra nativa del navegador, fea, en la columna angosta
// de la derecha). Mismo lenguaje visual que ClassServerCheckGrid en RichCategorySearch.tsx
// (filtros de Equipamiento/Materiales), pero de seleccion UNICA (classId/region son un
// solo valor aca, no un array) en vez de multi-seleccion.
function SingleSelectCheckGrid({
  label,
  options,
  activeCode,
  onSelect,
}: {
  label: string;
  options: { code: string | number; label: string; title?: string }[];
  activeCode: string | number;
  onSelect: (code: string | number) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[11px] font-medium text-text-dim">{label}</span>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const active = activeCode === o.code;
          return (
            <button
              key={o.code}
              type="button"
              title={o.title}
              onClick={() => onSelect(o.code)}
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
                    <path d="M1.5 5l2.5 2.5L8.5 2.5" stroke="var(--accent-ink)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </span>
              {o.label}
            </button>
          );
        })}
      </div>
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

function PvpResultCard({ m, t }: { m: PvpMatch; t: ReturnType<typeof useTranslations> }) {
  const advEntries = Object.entries(m.advancedStats);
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

      <div className="grid grid-cols-3 gap-3 border-t border-line pt-3 sm:grid-cols-6">
        <StatCell icon={<PowerIcon />} label={t("colPower")} value={m.poder.toLocaleString("es")} />
        <StatCell label={t("physAtk")} value={m.stats.physAtk.toLocaleString("es")} />
        <StatCell label={t("spellAtk")} value={m.stats.spellAtk.toLocaleString("es")} />
        <StatCell label={t("physDef")} value={m.stats.physDef.toLocaleString("es")} />
        <StatCell label={t("spellDef")} value={m.stats.spellDef.toLocaleString("es")} />
        <StatCell label={t("chipCodex")} value={String(m.codexTotal)} />
      </div>

      <div className="border-t border-line pt-3 sm:w-1/3">
        <PotentialBar value={m.potential.pvp} max={m.potential.pvpMax || 294} label={t("pvpPotentialLabel")} />
      </div>

      {advEntries.length > 0 && (
        <div className="flex flex-wrap gap-1.5 border-t border-line pt-3">
          {advEntries.map(([key, value]) => (
            <span key={key} className="rounded-full border border-line bg-surface px-2.5 py-1 text-xs text-text-dim">
              {t(`stat.${key}`)}: <span className="font-data text-text tabular">{value}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function statSliderGradient(pct: number) {
  return { background: `linear-gradient(to right, var(--accent) ${pct}%, var(--line) ${pct}%)` };
}

// Una fila por stat: icono (con insignia de aumento/reduccion si aplica, ver
// StatModifierBadge) + nombre + slider propio, siempre visible -- 0 = sin filtrar, igual
// criterio que precio/poder/nivel (pedido explicito del dueño, nov 2026: "abajo un
// selector similar al que usamos en el filtro de precio nuevo").
function PvpStatRow({
  Icon,
  modifier,
  label,
  value,
  max,
  step,
  isPercent,
  onChange,
}: {
  Icon: React.ComponentType<{ className?: string }>;
  modifier: StatModifier;
  label: string;
  value: number;
  max: number;
  step: number;
  // Distingue stats de % (la mayoria del catalogo, confirmado contra capturas reales del
  // dueño: "429.8%", "181.6%", etc) de los que son puntos de stat crudos sin % (PS/PM/
  // Precision/Evasion/Critico/Eva. de Critico/Precision y Evasion contra monstruos/Vida,
  // confirmado con los mismos datos reales: "2,812", "1,727", "5", etc) -- pedido
  // explicito del dueño, nov 2026: "haz que los stats que no son % se distingan de los
  // que si son %". El "%" al lado del recuadro es la señal visual.
  isPercent: boolean;
  onChange: (v: number) => void;
}) {
  const safeValue = Math.min(Math.max(value, 0), max);
  const pct = max > 0 ? (safeValue / max) * 100 : 0;
  return (
    <div className="flex items-start gap-2.5 rounded-lg px-1 py-1.5 transition hover:bg-surface-hover">
      <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-bg">
        <Icon className={`h-4.5 w-4.5 ${value > 0 ? "text-accent" : "text-text-dim"}`} />
        <StatModifierBadge modifier={modifier} />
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
            step={step}
            value={safeValue}
            onChange={(e) => onChange(Number(e.target.value))}
            style={statSliderGradient(pct)}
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
            {isPercent && <span className="text-xs font-semibold text-text-dim">%</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BuscarPvpPage() {
  const t = useTranslations("BuscarPvp");
  const tp = useTranslations("Presets");
  const subscribed = useSubscribed();
  const [fields, setFields] = useState<PvpCriteriaFields>(DEFAULT_FIELDS);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paywalled, setPaywalled] = useState(false);
  const [matches, setMatches] = useState<PvpMatch[] | null>(null);
  const [searchMeta, setSearchMeta] = useState<{ candidatesFound: number; checked: number } | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [relaxed, setRelaxed] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const [statSearch, setStatSearch] = useState("");
  const [savingAlert, setSavingAlert] = useState(false);
  const [alertSaved, setAlertSaved] = useState(false);
  const [alertError, setAlertError] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Recupera el ultimo set de filtros que el usuario uso en esta categoria (atado a su
  // cuenta, no al navegador) para que no tenga que volver a armarlo cada vez que entra.
  useEffect(() => {
    fetch("/api/search-filters/pvp", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: { criteria: Partial<PvpCriteriaFields> | null }) => {
        if (data.criteria) {
          setFields((prev) => ({ ...prev, ...data.criteria }));
        }
      })
      .catch(() => {});
  }, []);

  function update<K extends keyof PvpCriteriaFields>(key: K, value: PvpCriteriaFields[K]) {
    setFields((prev) => ({ ...prev, [key]: value }));
  }

  // Un solo helper en vez de toggle+update separados: cada fila de la lista plana no
  // tiene checkbox, el slider en 0 YA ES "sin filtrar" (mismo criterio que el resto del
  // sitio -- precio/poder/nivel tambien son "siempre visibles, 0/rango completo = sin
  // filtro"). Bajar a 0 saca la entrada del array en vez de dejarla en 0 adentro.
  function setAdvancedStatMin(key: string, min: number) {
    setFields((prev) => {
      if (min <= 0) {
        return { ...prev, advancedStatFilters: prev.advancedStatFilters.filter((f) => f.key !== key) };
      }
      const exists = prev.advancedStatFilters.some((f) => f.key === key);
      return {
        ...prev,
        advancedStatFilters: exists
          ? prev.advancedStatFilters.map((f) => (f.key === key ? { ...f, min } : f))
          : [...prev.advancedStatFilters, { key, min }],
      };
    });
  }

  function clearFilters() {
    setFields(DEFAULT_FIELDS);
    setMatches(null);
    setSearchMeta(null);
    setFiltersOpen(true);
  }

  async function runSearch(overrides?: Partial<PvpCriteriaFields>) {
    const toSubmit = overrides ? { ...fields, ...overrides } : fields;
    if (overrides) setFields(toSubmit);
    setSearching(true);
    setError(null);
    setCancelled(false);
    setPaywalled(false);
    fetch("/api/search-filters/pvp", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(toSubmit),
    }).catch(() => {});
    const controller = new AbortController();
    abortControllerRef.current = controller;
    try {
      const res = await fetch("/api/search/pvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...toSubmit, wemixFallbackUsd: 0.26 }),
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
      setFiltersOpen(false);
      setRelaxed(!!overrides);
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

  function stopSearch() {
    abortControllerRef.current?.abort();
  }

  async function saveAlert() {
    setSavingAlert(true);
    setAlertError(false);
    try {
      const res = await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category: "pvp", name: t("title"), criteria: { ...fields, wemixFallbackUsd: 0.26 } }),
      });
      if (!res.ok) throw new Error("No se pudo guardar la alerta");
      setAlertSaved(true);
    } catch {
      setAlertError(true);
    } finally {
      setSavingAlert(false);
    }
  }

  function seeSimilar() {
    const factor = 0.7;
    runSearch({
      maxPriceUsd: Math.round(fields.maxPriceUsd * 1.5),
      minPowerScore: Math.floor(fields.minPowerScore * factor),
      minHp: Math.floor(fields.minHp * factor),
      minMp: Math.floor(fields.minMp * factor),
      minPhysAtk: Math.floor(fields.minPhysAtk * factor),
      minSpellAtk: Math.floor(fields.minSpellAtk * factor),
      minPhysDef: Math.floor(fields.minPhysDef * factor),
      minSpellDef: Math.floor(fields.minSpellDef * factor),
      minPvpPotential: Math.floor(fields.minPvpPotential * factor),
      minCodex: Math.floor(fields.minCodex * factor),
      advancedStatFilters: fields.advancedStatFilters.map((f) => ({ ...f, min: Math.floor(f.min * factor) })),
    });
  }

  const intFormat = (n: number) => n.toLocaleString("es");

  const activeCriteria = useMemo(() => {
    const chips: { key: string; label: string; onRemove: () => void }[] = [];
    if (fields.minPriceUsd !== DEFAULT_FIELDS.minPriceUsd || fields.maxPriceUsd !== DEFAULT_FIELDS.maxPriceUsd) {
      chips.push({
        key: "price",
        label: `${t("chipPrice")}: $${fields.minPriceUsd} - $${fields.maxPriceUsd}`,
        onRemove: () => setFields((p) => ({ ...p, minPriceUsd: DEFAULT_FIELDS.minPriceUsd, maxPriceUsd: DEFAULT_FIELDS.maxPriceUsd })),
      });
    }
    if (fields.levelMin !== DEFAULT_FIELDS.levelMin || fields.levelMax !== DEFAULT_FIELDS.levelMax) {
      chips.push({
        key: "level",
        label: `${t("chipLevel")}: ${fields.levelMin} - ${fields.levelMax}`,
        onRemove: () => setFields((p) => ({ ...p, levelMin: DEFAULT_FIELDS.levelMin, levelMax: DEFAULT_FIELDS.levelMax })),
      });
    }
    if (fields.minPowerScore !== DEFAULT_FIELDS.minPowerScore) {
      chips.push({
        key: "power",
        label: `${t("chipPower")}: ${intFormat(fields.minPowerScore)}+`,
        onRemove: () => setFields((p) => ({ ...p, minPowerScore: DEFAULT_FIELDS.minPowerScore })),
      });
    }
    if (fields.classId !== 0) {
      chips.push({
        key: "class",
        label: `${t("chipClass")}: ${CLASS_LABELS[fields.classId] ?? fields.classId}`,
        onRemove: () => setFields((p) => ({ ...p, classId: 0 })),
      });
    }
    if (fields.region) {
      chips.push({
        key: "region",
        label: `${t("chipRegion")}: ${fields.region}`,
        onRemove: () => setFields((p) => ({ ...p, region: "" })),
      });
    }
    const statFields: { key: string; chipKey: string; field: "minHp" | "minMp" | "minPhysAtk" | "minSpellAtk" | "minPhysDef" | "minSpellDef" }[] = [
      { key: "hp", chipKey: "chipHp", field: "minHp" },
      { key: "mp", chipKey: "chipMp", field: "minMp" },
      { key: "physAtk", chipKey: "chipPhysAtk", field: "minPhysAtk" },
      { key: "spellAtk", chipKey: "chipSpellAtk", field: "minSpellAtk" },
      { key: "physDef", chipKey: "chipPhysDef", field: "minPhysDef" },
      { key: "spellDef", chipKey: "chipSpellDef", field: "minSpellDef" },
    ];
    for (const { key, chipKey, field } of statFields) {
      if (fields[field] > 0) {
        chips.push({
          key,
          label: `${t(chipKey)}: ${intFormat(fields[field])}+`,
          onRemove: () => setFields((p) => ({ ...p, [field]: 0 })),
        });
      }
    }
    if (fields.minPvpPotential > 0) {
      chips.push({
        key: "potential",
        label: `${t("chipPotential")}: ${fields.minPvpPotential}+`,
        onRemove: () => setFields((p) => ({ ...p, minPvpPotential: 0 })),
      });
    }
    if (fields.minCodex > 0) {
      chips.push({
        key: "codex",
        label: `${t("chipCodex")}: ${fields.minCodex}+`,
        onRemove: () => setFields((p) => ({ ...p, minCodex: 0 })),
      });
    }
    for (const filter of fields.advancedStatFilters) {
      if (filter.min > 0) {
        chips.push({
          key: `adv-${filter.key}`,
          label: `${t(`stat.${filter.key}`)}: ${intFormat(filter.min)}+`,
          onRemove: () => setAdvancedStatMin(filter.key, 0),
        });
      }
    }
    return chips;
  }, [fields, t]);


  type BaseStatField = "minSpellAtk" | "minPhysAtk" | "minHp" | "minMp" | "minPhysDef" | "minSpellDef" | "minPvpPotential";
  // Lista plana de filas, en orden de prioridad:
  // 1) Ataque Magico/Fisico (los 2 que el dueño marco como mas importantes)
  // 2) HP/MP/Defensa Fisica/Defensa Magica -- antes escondidos en "+ Mas filtros", pedido
  //    explicito del dueño de sacarlos de ahi y tratarlos "como stats, buscables tambien
  //    como los demas". Van pegados a Ataque Magico/Fisico porque los 6 son el mismo tipo
  //    de dato (stats base de combate, vienen gratis en nft/lists).
  // 3) Los 26 del catalogo de lib/pvpStats.ts (orden fijado ahi).
  // 4) Potencial PvP al final -- es un resumen/meta-stat (cuanto invertiste en el arbol),
  //    no un stat de combate puntual, asi que cierra la lista en vez de competir con los
  //    stats de pelea de arriba.
  const rankedStatRows = useMemo(() => {
    const term = statSearch.trim().toLowerCase();
    const rows: React.ReactNode[] = [];
    function pushBaseRow(field: BaseStatField, Icon: React.ComponentType<{ className?: string }>, label: string, max: number, step: number) {
      if (term && !label.toLowerCase().includes(term)) return;
      rows.push(
        <PvpStatRow
          key={field}
          Icon={Icon}
          modifier={null}
          label={label}
          value={fields[field]}
          max={max}
          step={step}
          isPercent={false}
          onChange={(v) => update(field, v)}
        />,
      );
    }
    // Pedido explicito del dueño: "el ataque magico o fisico subelo a 200k ps m" -- ATQ
    // Magico/Fisico y PM subieron a 200k (antes 20k/20k/50k). PS se deja en 300k, ya
    // estaba por encima de 200k asi que no hacia falta tocarlo.
    pushBaseRow("minSpellAtk", SpellAtkIcon, t("spellAtk"), 200000, 2500);
    pushBaseRow("minPhysAtk", PhysAtkIcon, t("physAtk"), 200000, 2500);
    pushBaseRow("minHp", HpIcon, t("hp"), 300000, 5000);
    pushBaseRow("minMp", MpIcon, t("mp"), 200000, 2500);
    pushBaseRow("minPhysDef", PhysDefIcon, t("physDef"), 20000, 250);
    pushBaseRow("minSpellDef", SpellDefIcon, t("spellDef"), 20000, 250);
    for (const def of ADVANCED_STAT_DEFS) {
      const label = t(`stat.${def.key}`);
      if (term && !label.toLowerCase().includes(term)) continue;
      const iconDef = STAT_ICON_DEF[def.key];
      const filter = fields.advancedStatFilters.find((f) => f.key === def.key);
      const isRaw = RAW_VALUE_STAT_KEYS.has(def.key);
      rows.push(
        <PvpStatRow
          key={def.key}
          Icon={iconDef.Icon}
          modifier={iconDef.modifier}
          label={label}
          value={filter?.min ?? 0}
          max={isRaw ? RAW_STAT_MAX : PERCENT_STAT_MAX}
          step={isRaw ? 100 : 1}
          isPercent={!isRaw}
          onChange={(v) => setAdvancedStatMin(def.key, v)}
        />,
      );
    }
    pushBaseRow("minPvpPotential", PvpPotentialIcon, t("minPvpPotential"), 294, 1);
    return rows;
  }, [statSearch, fields, t]);

  const classChipOptions = CLASS_OPTIONS.map((c) => ({
    code: c.code,
    label: c.code === 0 ? tp("classesAll") : c.label,
  }));
  const regionChipOptions = REGION_OPTIONS.map((r) => {
    const label = r.code === "" ? tp("regionsAll") : tp.has(`regions.${r.code}`) ? tp(`regions.${r.code}`) : r.label;
    return { code: r.code, label: r.code || label, title: label };
  });

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-5 py-6 sm:py-8">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
        <div className="flex flex-col gap-3">
          {filtersOpen ? (
            <section className="rounded-2xl border border-line bg-surface px-5 py-5">
              {/* Boton de Buscar tambien arriba, al lado del titulo -- pedido explicito
                  del dueño, nov 2026: "el boton de buscar para el pvp ponlo arriba en
                  este espacio", para no tener que bajar los ~30 filas de stats para
                  buscar. El de abajo (con el estado de error/reintentar) se queda igual. */}
              <h2 className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 font-display text-base text-text">
                  <SlidersIcon className="h-4.5 w-4.5 text-accent" />
                  {t("filtersTitle")}
                </span>
                {!subscribed ? (
                  <button
                    type="button"
                    onClick={() => setPaywalled(true)}
                    title={t("needsPremiumTooltip")}
                    className="flex shrink-0 cursor-not-allowed items-center gap-1.5 rounded-lg border border-line bg-bg px-3 py-1.5 text-xs font-semibold text-text-dim opacity-60 transition hover:opacity-80"
                  >
                    <LockIcon className="h-3.5 w-3.5" />
                    {t("needsPremiumButton")}
                  </button>
                ) : searching ? (
                  <button
                    type="button"
                    onClick={stopSearch}
                    className="flex shrink-0 items-center gap-1.5 rounded-lg border border-epic bg-epic-soft px-3 py-1.5 text-xs font-semibold text-epic transition hover:bg-epic hover:text-bg"
                  >
                    <StopIcon className="h-3.5 w-3.5" />
                    {t("stopSearch")}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => runSearch()}
                    className="flex shrink-0 items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-accent-ink transition hover:brightness-110"
                  >
                    <SearchIcon className="h-3.5 w-3.5 shrink-0" />
                    {t("search")}
                  </button>
                )}
              </h2>

              {/* Lista plana de stats de combate, uno por fila con icono + slider propio
                  -- reemplaza el acordeon por grupos + checkbox-luego-numero de antes
                  (pedido explicito del dueño, nov 2026: "cada stats debe estar suelto
                  individualmente... ordenado de mas importante a menos importante...
                  cada uno con un logotipo de referencia... abajo un selector similar al
                  del filtro de precio"). Ataque Fisico/Magico se promueven aca arriba de
                  todo (antes escondidos en "+ Mas filtros") porque el dueño los marco como
                  los 2 mas importantes. El orden del resto sale de ADVANCED_STAT_DEFS en
                  lib/pvpStats.ts (criterio del dueño, no meta confirmada del juego). */}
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
                {rankedStatRows.length === 0 ? (
                  <p className="px-1 py-4 text-center text-sm text-text-dim">{t("advancedStatsNoMatches")}</p>
                ) : (
                  <div className="mt-1 grid grid-cols-1 gap-x-4 sm:grid-cols-2">{rankedStatRows}</div>
                )}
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
                      onClick={() => runSearch()}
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
                {error && (
                  <div className="flex flex-wrap items-center justify-center gap-2 text-center text-sm text-epic">
                    {error}
                    <button
                      type="button"
                      onClick={() => runSearch()}
                      disabled={searching}
                      className="rounded-full border border-epic px-3 py-1 text-xs text-epic transition hover:bg-epic hover:text-bg disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {t("retrySearch")}
                    </button>
                  </div>
                )}
              </div>
            </section>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-6 py-4">
              <span className="text-sm text-text-dim">{t("filtersTitle")}</span>
              <button
                type="button"
                onClick={() => setFiltersOpen(true)}
                className="rounded-full border border-line px-4 py-1.5 text-sm text-text transition hover:border-accent hover:text-accent"
              >
                {t("editFilters")}
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4 lg:sticky lg:top-20">
          {/* Precio/Poder/Nivel/Codex -- antes cajas de numero arriba del todo en la
              columna principal; pedido explicito del dueño, nov 2026: "el filtro de
              precio poder y nivel de este pasalos al lado derecho arriba mas pequenos
              pero que se vean bien con el estilo nuevo". Codex va aca tambien pero
              separado de la lista de stats de combate ("el codice tambien ponlo pero
              aparte porque es aparte eso") -- no es un stat de pelea, es progreso de
              coleccion. */}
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
            <SingleRangeSlider
              icon={<CodexIcon className="h-3 w-3 shrink-0" />}
              label={t("minCodex")}
              min={0}
              max={500}
              step={5}
              value={fields.minCodex}
              onChange={(v) => update("minCodex", v)}
              format={(v) => String(v)}
              openEnded
            />
            {/* Clase/Region -- antes la pestaña "Clase y region" de "+ Mas filtros", que
                el dueño pidio sacar de ahi ("quita eso de ahi") y mover aca, chico, al
                lado de los demas filtros compactos. */}
            <div className="flex flex-col gap-3 border-t border-line pt-4">
              <SingleSelectCheckGrid label={t("classLabel")} options={classChipOptions} activeCode={fields.classId} onSelect={(c) => update("classId", c as number)} />
              <SingleSelectCheckGrid label={t("regionLabel")} options={regionChipOptions} activeCode={fields.region} onSelect={(c) => update("region", c as string)} />
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-surface px-5 py-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm text-text">{t("activeCriteriaTitle")}</h2>
              {activeCriteria.length > 0 && (
                <button
                  type="button"
                  onClick={() => setFields((p) => ({ ...DEFAULT_FIELDS, classId: p.classId, region: p.region }))}
                  className="text-xs text-text-dim transition hover:text-epic"
                >
                  {t("clearAll")}
                </button>
              )}
            </div>
            {activeCriteria.length === 0 ? (
              <p className="mt-3 text-xs text-text-dim">{t("noActiveCriteria")}</p>
            ) : (
              <div className="mt-3 flex flex-col gap-2">
                {activeCriteria.map((chip) => (
                  <span
                    key={chip.key}
                    className="flex items-center justify-between gap-2 rounded-lg border border-line bg-bg px-3 py-1.5 text-xs text-text"
                  >
                    {chip.label}
                    <button
                      type="button"
                      onClick={chip.onRemove}
                      aria-label={t("clearAll")}
                      className="text-text-dim transition hover:text-epic"
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-line bg-surface px-5 py-5">
            <h2 className="font-display text-sm text-text">{t("resultsCountTitle")}</h2>
            {matches ? (
              <>
                <p className="mt-2 font-data text-3xl text-accent tabular">{matches.length}</p>
                <p className="mt-1 text-xs text-text-dim">{t("resultsCountHint")}</p>
                {searchMeta && (
                  <>
                    <p className="mt-2 text-xs text-text-dim">
                      {t("resultsMeta", { checked: searchMeta.checked, total: searchMeta.candidatesFound })}
                    </p>
                    {searchMeta.checked < searchMeta.candidatesFound && (
                      <p className="mt-1.5 text-xs text-text-dim">{t("resultsMetaHint")}</p>
                    )}
                  </>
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
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-6 py-4">
            <div className="flex items-center gap-2">
              <UsersIcon className="h-4.5 w-4.5 text-accent" />
              <h2 className="font-display text-xl text-text">{t("results")}</h2>
              <span className="rounded-full border border-line bg-bg px-2.5 py-0.5 font-data text-xs text-text-dim tabular">
                {matches.length}
              </span>
            </div>
            {relaxed && matches.length > 0 && <span className="text-xs text-text-dim">{t("seeSimilarHint")}</span>}
          </div>

          {matches.length === 0 ? (
            <div className="flex flex-col items-center gap-4 px-6 py-14 text-center">
              <div>
                <p className="font-display text-base text-text">{t("noMatchesTitle")}</p>
                <p className="mt-1 text-sm text-text-dim">{t("noMatches")}</p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={seeSimilar}
                  disabled={searching}
                  className="rounded-full border border-accent bg-accent-soft px-4 py-2 text-sm font-medium text-accent transition hover:bg-accent hover:text-bg disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {t("seeSimilar")}
                </button>
                <button
                  type="button"
                  onClick={saveAlert}
                  disabled={savingAlert || alertSaved}
                  className="rounded-full border border-line bg-bg px-4 py-2 text-sm text-text-dim transition hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {alertSaved ? t("activateAlertSaved") : savingAlert ? t("activateAlertSaving") : t("activateAlert")}
                </button>
              </div>
              {alertError && <p className="text-xs text-new">{t("activateAlertError")}</p>}
            </div>
          ) : (
            <ResultsList
              items={matches}
              getKey={(m) => m.id}
              containerClassName="flex flex-col gap-3 px-6 py-5"
              renderCard={(m) => <PvpResultCard m={m} t={t} />}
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
