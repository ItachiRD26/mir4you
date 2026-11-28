"use client";

import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import {
  AccountAvatar,
  ArrowRightIcon,
  CLASS_LABELS,
  CompactField,
  CompactMatchRow,
  ExternalLinkIcon,
  FilterTabs,
  ItemSlot,
  LockIcon,
  MoreFiltersDisclosure,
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
import { AdvancedStatPicker } from "@/app/AdvancedStatPicker";
import { FARMING_STAT_DEFS, FARMING_STAT_GROUPS } from "@/lib/farmingStats";
import { BUILDING_DEFS, BUILDING_GROUPS } from "@/lib/buildingLevels";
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
  minHp: number;
  minMp: number;
  minPhysAtk: number;
  minSpellAtk: number;
  minPhysDef: number;
  minSpellDef: number;
  minHuntingPotential: number;
  farmingStatFilters: FarmingStatFilterField[];
  buildingFilters: BuildingFilterField[];
  materialMinQuantity: number;
  materialOnlyTradeable: boolean;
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
  materiales: MatchItem[];
  recursos: Record<string, number>;
  equipo: GearPiece[];
}

const DEFAULT_FIELDS: MinerosCriteriaFields = {
  levelMin: 1,
  levelMax: 200,
  minPriceUsd: 5,
  maxPriceUsd: 50,
  minPowerScore: 0,
  minHp: 0,
  minMp: 0,
  minPhysAtk: 0,
  minSpellAtk: 0,
  minPhysDef: 0,
  minSpellDef: 0,
  minHuntingPotential: 0,
  farmingStatFilters: [],
  buildingFilters: [],
  materialMinQuantity: 5000,
  materialOnlyTradeable: false,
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
        <AccountAvatar clase={m.clase} size={52} />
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

      <div className="grid grid-cols-3 gap-3 border-t border-line pt-3 sm:grid-cols-5">
        <StatCell icon={<PowerIcon />} label={t("powerLabel")} value={m.poder.toLocaleString("es")} />
        <StatCell label={t("physAtk")} value={m.stats.physAtk.toLocaleString("es")} />
        <StatCell label={t("spellAtk")} value={m.stats.spellAtk.toLocaleString("es")} />
        <StatCell label={t("physDef")} value={m.stats.physDef.toLocaleString("es")} />
        <StatCell label={t("spellDef")} value={m.stats.spellDef.toLocaleString("es")} />
      </div>

      <div className="border-t border-line pt-3 sm:w-1/3">
        <PotentialBar value={m.potential.hunting} max={m.potential.huntingMax || 294} label={t("huntingPotentialLabel")} />
      </div>

      {m.materiales.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 border-t border-line pt-3">
          <span className="text-[11px] text-text-dim">{t("materialsLabel")}</span>
          {m.materiales.slice(0, 8).map((it, i) => (
            <ItemSlot key={`${m.id}-mat-${i}`} iconUrl={it.icono} label={`${it.nombre} x${it.cantidad}`} grade={it.grado} />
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
  const [secondaryTab, setSecondaryTab] = useState<"materials" | "combat" | "farmingStats">("materials");
  const abortControllerRef = useRef<AbortController | null>(null);

  function update<K extends keyof MinerosCriteriaFields>(key: K, value: MinerosCriteriaFields[K]) {
    setFields((prev) => ({ ...prev, [key]: value }));
  }

  function toggleFarmingStat(key: string) {
    setFields((prev) => {
      const exists = prev.farmingStatFilters.some((f) => f.key === key);
      const farmingStatFilters = exists
        ? prev.farmingStatFilters.filter((f) => f.key !== key)
        : [...prev.farmingStatFilters, { key, min: 0 }];
      return { ...prev, farmingStatFilters };
    });
  }

  function updateFarmingStat(key: string, min: number) {
    setFields((prev) => ({
      ...prev,
      farmingStatFilters: prev.farmingStatFilters.map((f) => (f.key === key ? { ...f, min } : f)),
    }));
  }

  function toggleBuilding(key: string) {
    setFields((prev) => {
      const exists = prev.buildingFilters.some((f) => f.key === key);
      const buildingFilters = exists
        ? prev.buildingFilters.filter((f) => f.key !== key)
        : [...prev.buildingFilters, { key, min: 0 }];
      return { ...prev, buildingFilters };
    });
  }

  function updateBuilding(key: string, min: number) {
    setFields((prev) => ({
      ...prev,
      buildingFilters: prev.buildingFilters.map((f) => (f.key === key ? { ...f, min } : f)),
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

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-5 py-6 sm:py-8">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
        <section className="rounded-2xl border border-line bg-surface px-5 py-5">
          <h2 className="flex items-center gap-2 font-display text-base text-text">
            <SlidersIcon className="h-4.5 w-4.5 text-accent" />
            {t("filtersTitle")}
          </h2>
          <p className="mt-1 text-xs text-text-dim">{t("whatToSearchHint")}</p>

          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            <CompactField label={t("minPrice")} value={fields.minPriceUsd} onChange={(v) => update("minPriceUsd", v)} prefix="$" />
            <CompactField label={t("maxPrice")} value={fields.maxPriceUsd} onChange={(v) => update("maxPriceUsd", v)} prefix="$" />
            <CompactField label={t("minPower")} value={fields.minPowerScore} onChange={(v) => update("minPowerScore", v)} />
            <CompactField label={t("minLevel")} value={fields.levelMin} onChange={(v) => update("levelMin", v)} />
            <CompactField label={t("maxLevel")} value={fields.levelMax} onChange={(v) => update("levelMax", v)} />
          </div>

          <AdvancedStatPicker
            t={t}
            statDefs={BUILDING_DEFS}
            groups={BUILDING_GROUPS}
            filters={fields.buildingFilters}
            onToggle={toggleBuilding}
            onUpdateMin={updateBuilding}
            titleKey="buildingsSectionTitle"
            hintKey="buildingsSectionHint"
            searchPlaceholderKey="buildingsSearchPlaceholder"
            noMatchesKey="buildingsNoMatches"
            defaultOpen
          />

          {/* Todo lo que no es Conquista (el filtro principal, arriba) es secundario
              para un flipper de Mineros -- materiales, combate base y stats de farmeo
              viven juntos en UN acordeon discreto con pestañas, en vez de 3 secciones
              sueltas con el mismo peso visual. */}
          <MoreFiltersDisclosure
            label={t("moreFiltersLabel")}
            badge={
              (fields.materialOnlyTradeable ? 1 : 0) +
                [fields.minHp, fields.minMp, fields.minPhysAtk, fields.minSpellAtk, fields.minPhysDef, fields.minSpellDef].filter((v) => v > 0).length +
                fields.farmingStatFilters.length || undefined
            }
          >
            <FilterTabs
              tabs={[
                { key: "materials", label: t("materialsSectionTitle"), badge: fields.materialOnlyTradeable ? 1 : undefined },
                {
                  key: "combat",
                  label: t("combatSectionTitle"),
                  badge: [fields.minHp, fields.minMp, fields.minPhysAtk, fields.minSpellAtk, fields.minPhysDef, fields.minSpellDef].filter((v) => v > 0).length || undefined,
                },
                { key: "farmingStats", label: t("advancedStatsTitle"), badge: fields.farmingStatFilters.length || undefined },
              ]}
              active={secondaryTab}
              onChange={(k) => setSecondaryTab(k as "materials" | "combat" | "farmingStats")}
            />

            {secondaryTab === "materials" && (
              <div className="flex flex-col gap-3">
                <p className="text-xs text-text-dim">{t("materialsSectionHint")}</p>
                <div className="grid grid-cols-2 gap-2.5 sm:w-2/3">
                  <CompactField label={t("minQuantity")} value={fields.materialMinQuantity} onChange={(v) => update("materialMinQuantity", v)} />
                  <CompactField label={t("minHuntingPotential")} value={fields.minHuntingPotential} onChange={(v) => update("minHuntingPotential", v)} />
                </div>
                <label className="flex items-center gap-2 text-xs text-text-dim">
                  <input
                    type="checkbox"
                    checked={fields.materialOnlyTradeable}
                    onChange={(e) => update("materialOnlyTradeable", e.target.checked)}
                    className="h-4 w-4 accent-accent"
                  />
                  {t("onlyTradeable")}
                </label>
              </div>
            )}

            {secondaryTab === "combat" && (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                <CompactField label={t("hp")} value={fields.minHp} onChange={(v) => update("minHp", v)} />
                <CompactField label={t("mp")} value={fields.minMp} onChange={(v) => update("minMp", v)} />
                <CompactField label={t("physAtk")} value={fields.minPhysAtk} onChange={(v) => update("minPhysAtk", v)} />
                <CompactField label={t("spellAtk")} value={fields.minSpellAtk} onChange={(v) => update("minSpellAtk", v)} />
                <CompactField label={t("physDef")} value={fields.minPhysDef} onChange={(v) => update("minPhysDef", v)} />
                <CompactField label={t("spellDef")} value={fields.minSpellDef} onChange={(v) => update("minSpellDef", v)} />
              </div>
            )}

            {secondaryTab === "farmingStats" && (
              <AdvancedStatPicker
                t={t}
                statDefs={FARMING_STAT_DEFS}
                groups={FARMING_STAT_GROUPS}
                filters={fields.farmingStatFilters}
                onToggle={toggleFarmingStat}
                onUpdateMin={updateFarmingStat}
              />
            )}
          </MoreFiltersDisclosure>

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
            <div className="px-6 py-14 text-center text-sm text-text-dim">{t("noMatches")}</div>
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
