"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import {
  AccountAvatar,
  ArrowRightIcon,
  CLASS_LABELS,
  CompactField,
  CompactMatchRow,
  ExternalLinkIcon,
  IconGridTile,
  ItemSlot,
  LockIcon,
  PowerIcon,
  SlidersIcon,
  UsersIcon,
} from "@/app/shared";
import { Link } from "@/i18n/navigation";
import FavoriteButton from "@/app/FavoriteButton";
import ResultsList from "@/app/ResultsList";
import { useSubscribed } from "@/app/SubscriptionContext";
import { AdvancedStatPicker } from "@/app/AdvancedStatPicker";
import { CRAFT_STAT_DEFS, CRAFT_STAT_GROUPS } from "@/lib/craftStats";
import type { GearPiece, MatchItem } from "@/lib/types";

interface CraftStatFilterField {
  key: string;
  min: number;
}

interface LegendariosFields {
  levelMin: number;
  levelMax: number;
  minPriceUsd: number;
  maxPriceUsd: number;
  minPowerScore: number;
  materialMinQuantity: number;
  onlyTradeableMaterials: boolean;
  craftStatFilters: CraftStatFilterField[];
}

interface LegendariosMatch {
  id: string;
  url: string;
  nivel: number;
  clase: number;
  servidor: string;
  precio_usd: number;
  poder: number;
  craftStats: Record<string, number>;
  materiales: MatchItem[];
  equipo: GearPiece[];
}

const DEFAULT_FIELDS: LegendariosFields = {
  levelMin: 1,
  levelMax: 200,
  minPriceUsd: 5,
  maxPriceUsd: 80,
  minPowerScore: 0,
  materialMinQuantity: 10,
  onlyTradeableMaterials: false,
  craftStatFilters: [],
};

function ResultCard({ m, t }: { m: LegendariosMatch; t: ReturnType<typeof useTranslations> }) {
  const classLabel = CLASS_LABELS[m.clase] ?? m.clase;
  const visibleMaterials = m.materiales.slice(0, 6);
  const restCount = m.materiales.length - visibleMaterials.length;
  const craftStatEntries = Object.entries(m.craftStats).filter(([, v]) => v > 0);

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-line bg-bg p-3.5 transition hover:border-accent/50 sm:flex-row sm:items-center">
      <AccountAvatar clase={m.clase} powerScore={m.poder} size={60} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-text">
          {t("levelAbbrev")} {m.nivel} · {classLabel}
        </p>
        <p className="text-xs text-text-dim">{m.servidor || "—"}</p>
        {visibleMaterials.length > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {visibleMaterials.map((it, i) => (
              <div key={`${m.id}-mat-${i}`} className="h-11 w-11 shrink-0">
                <IconGridTile iconUrl={it.icono} label={it.nombre} grade={it.grado} quantity={it.cantidad} />
              </div>
            ))}
            {restCount > 0 && (
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border-2 border-line bg-surface text-xs text-text-dim">
                +{restCount}
              </div>
            )}
          </div>
        )}
        {m.equipo.length > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {m.equipo.slice(0, 5).map((g, i) => (
              <ItemSlot key={`${m.id}-gear-${i}`} iconUrl={g.icono} label={g.nombre} grade={g.grado} />
            ))}
          </div>
        )}
        {craftStatEntries.length > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {craftStatEntries.map(([key, value]) => {
              const def = CRAFT_STAT_DEFS.find((d) => d.key === key);
              return (
                <span key={key} className="rounded-full border border-line bg-surface px-2 py-0.5 text-[11px] text-text-dim">
                  {def ? t(`stat.${def.key}`) : key}: <span className="text-text">{value.toFixed(1)}%</span>
                </span>
              );
            })}
          </div>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-5">
        <div className="flex flex-col items-start gap-0.5">
          <span className="flex items-center gap-1 text-[11px] text-text-dim">
            <PowerIcon />
            {t("powerLabel")}
          </span>
          <span className="font-data text-text tabular">{m.poder.toLocaleString("es")}</span>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-4 sm:border-l sm:border-line sm:pl-4">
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
  );
}

export default function BuscarLegendariosPage() {
  const t = useTranslations("BuscarLegendarios");
  const subscribed = useSubscribed();
  const [fields, setFields] = useState<LegendariosFields>(DEFAULT_FIELDS);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paywalled, setPaywalled] = useState(false);
  const [matches, setMatches] = useState<LegendariosMatch[] | null>(null);
  const [searchMeta, setSearchMeta] = useState<{ candidatesFound: number; checked: number } | null>(null);
  const [savingAlert, setSavingAlert] = useState(false);
  const [alertSaved, setAlertSaved] = useState(false);
  const [alertError, setAlertError] = useState(false);

  function update<K extends keyof LegendariosFields>(key: K, value: LegendariosFields[K]) {
    setFields((prev) => ({ ...prev, [key]: value }));
  }

  function toggleCraftStat(key: string) {
    setFields((prev) => {
      const exists = prev.craftStatFilters.some((f) => f.key === key);
      const craftStatFilters = exists
        ? prev.craftStatFilters.filter((f) => f.key !== key)
        : [...prev.craftStatFilters, { key, min: 0 }];
      return { ...prev, craftStatFilters };
    });
  }

  function setCraftStatMin(key: string, min: number) {
    setFields((prev) => ({
      ...prev,
      craftStatFilters: prev.craftStatFilters.map((f) => (f.key === key ? { ...f, min } : f)),
    }));
  }

  async function runSearch() {
    setSearching(true);
    setError(null);
    setPaywalled(false);
    setMatches(null);
    try {
      const res = await fetch("/api/search/legendarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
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
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSearching(false);
    }
  }

  async function saveAlert() {
    setSavingAlert(true);
    setAlertError(false);
    try {
      const res = await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category: "legendarios", name: t("title"), criteria: fields }),
      });
      if (!res.ok) throw new Error("No se pudo guardar la alerta");
      setAlertSaved(true);
    } catch {
      setAlertError(true);
    } finally {
      setSavingAlert(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-5 py-6 sm:py-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[360px_minmax(0,1fr)] lg:items-start">
        <section className="rounded-2xl border border-line bg-surface px-5 py-5 sm:px-6 sm:py-6">
          <h2 className="flex items-center gap-2 font-display text-xl text-text">
            <SlidersIcon className="h-4.5 w-4.5 text-accent" />
            {t("filtersTitle")}
          </h2>
          <p className="mt-1 text-xs text-text-dim">{t("whatToSearchHint")}</p>

          {/* Fila densa de esenciales (precio/nivel/poder/cantidad de material) -- antes
              eran 4 bloques apilados de a 2, cada uno ocupando su propia fila entera; en
              UNA sola grilla chica queda mas corto y en linea con Pvp/Mineros. */}
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            <CompactField label={t("minPrice")} value={fields.minPriceUsd} onChange={(v) => update("minPriceUsd", v)} prefix="$" />
            <CompactField label={t("maxPrice")} value={fields.maxPriceUsd} onChange={(v) => update("maxPriceUsd", v)} prefix="$" />
            <CompactField label={t("minPower")} value={fields.minPowerScore} onChange={(v) => update("minPowerScore", v)} />
            <CompactField label={t("minLevel")} value={fields.levelMin} onChange={(v) => update("levelMin", v)} />
            <CompactField label={t("maxLevel")} value={fields.levelMax} onChange={(v) => update("levelMax", v)} />
            <CompactField label={t("minQuantity")} value={fields.materialMinQuantity} onChange={(v) => update("materialMinQuantity", v)} />
          </div>
          <label className="mt-3 flex items-center gap-2 text-xs text-text-dim">
            <input
              type="checkbox"
              checked={fields.onlyTradeableMaterials}
              onChange={(e) => update("onlyTradeableMaterials", e.target.checked)}
              className="h-4 w-4 accent-accent"
            />
            {t("onlyTradeable")}
          </label>

          <div className="mt-5 border-t border-line pt-5">
            <AdvancedStatPicker
              t={t}
              statDefs={CRAFT_STAT_DEFS}
              groups={CRAFT_STAT_GROUPS}
              filters={fields.craftStatFilters}
              onToggle={toggleCraftStat}
              onUpdateMin={setCraftStatMin}
              titleKey="craftStatsTitle"
              hintKey="craftStatsHint"
              searchPlaceholderKey="craftStatsSearchPlaceholder"
              noMatchesKey="craftStatsNoMatches"
              defaultOpen
            />
          </div>

          <div className="mt-6 flex flex-col gap-3 border-t border-line pt-6">
            {!subscribed ? (
              <button
                type="button"
                onClick={() => setPaywalled(true)}
                title={t("needsPremiumTooltip")}
                className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-line bg-bg px-5 py-3 text-sm font-semibold text-text-dim opacity-60 transition hover:opacity-80"
              >
                <LockIcon />
                {t("needsPremiumButton")}
              </button>
            ) : (
              <button
                onClick={runSearch}
                disabled={searching}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-accent-ink transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {searching ? t("searching") : t("search")}
                {!searching && <ArrowRightIcon />}
              </button>
            )}
            {searching && <span className="text-center text-xs text-text-dim">{t("searchingHint")}</span>}
            {error && <span className="text-center text-sm text-epic">{error}</span>}
          </div>
        </section>

        <div className="flex flex-col gap-4">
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
              <p className="text-sm text-text">{t("searching")}</p>
              <p className="text-xs text-text-dim">{t("searchingHint")}</p>
            </section>
          )}

          {!matches && !paywalled && !searching && (
            <section className="rounded-2xl border border-dashed border-line bg-surface px-6 py-14 text-center">
              <p className="text-sm text-text-dim">{t("whatToSearchHint")}</p>
            </section>
          )}

          {matches && (
            <section className="rounded-2xl border border-line bg-surface">
              <div className="flex items-center gap-2 border-b border-line px-6 py-4">
                <UsersIcon className="h-4.5 w-4.5 text-accent" />
                <h2 className="font-display text-xl text-text">{t("results")}</h2>
                <span className="rounded-full border border-line bg-bg px-2.5 py-0.5 font-data text-xs text-text-dim tabular">
                  {matches.length}
                </span>
                {searchMeta && (
                  <span className="ml-auto text-xs text-text-dim">
                    {t("resultsMeta", { checked: searchMeta.checked, total: searchMeta.candidatesFound })}
                  </span>
                )}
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
                  renderCard={(m) => <ResultCard m={m} t={t} />}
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
      </div>
    </div>
  );
}
