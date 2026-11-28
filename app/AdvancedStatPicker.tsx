"use client";

import { useState } from "react";
import { SearchIcon } from "@/app/shared";

// El namespace cambia segun quien use este componente (BuscarPvp/BuscarMineros), asi
// que no se puede tipar "t" con el tipo estricto que devuelve useTranslations (ese tipo
// valida las claves contra UN namespace fijo en especifico) -- se tipa mas suelto a
// proposito, alcanza con que sea invocable como (clave, valores?).
type TranslateFn = (key: string, values?: Record<string, string | number | Date>) => string;

// Picker de "stats avanzados" generico -- extraido de app/[locale]/(dashboard)/buscar/pvp/page.tsx
// (el primero en tenerlo) para que Mineros lo pueda reusar con su propio catalogo de
// stats (lib/farmingStats.ts) y su propio namespace de i18n, sin duplicar el JSX. El
// namespace que se le pasa en "t" tiene que tener las mismas claves que ya usaba
// BuscarPvp para esto: advancedStatsTitle, advancedStatsHint,
// advancedStatsSearchPlaceholder, advancedStatsNoMatches, min, removeFilter, y los
// mapas group.* / stat.* para cada grupo/clave del catalogo que se le pase.
export interface StatPickerDef<G extends string> {
  key: string;
  group: G;
}

export interface StatPickerFilter {
  key: string;
  min: number;
}

export function AdvancedStatPicker<G extends string>({
  t,
  statDefs,
  groups,
  filters,
  onToggle,
  onUpdateMin,
  titleKey = "advancedStatsTitle",
  hintKey = "advancedStatsHint",
  searchPlaceholderKey = "advancedStatsSearchPlaceholder",
  noMatchesKey = "advancedStatsNoMatches",
  defaultOpen = false,
}: {
  t: TranslateFn;
  statDefs: StatPickerDef<G>[];
  groups: G[];
  filters: StatPickerFilter[];
  onToggle: (key: string) => void;
  onUpdateMin: (key: string, min: number) => void;
  // Claves de i18n alternativas -- por defecto son las de siempre (BuscarPvp las definio
  // primero), pero una pagina que necesite DOS pickers distintos (ej. Mineros: stats de
  // farmeo + edificios de Conquista) les tiene que dar textos propios, si no los dos
  // mostrarian el mismo titulo/hint.
  titleKey?: string;
  hintKey?: string;
  searchPlaceholderKey?: string;
  noMatchesKey?: string;
  // Si esta instancia es el filtro PRINCIPAL de la categoria (ej. Conquista en Mineros,
  // stats de mejora en Legendarios) arranca expandida Y con mas peso visual (acento),
  // en vez del tratamiento gris-neutro de siempre -- asi el usuario no tiene que hacer
  // click para ver lo que mas le importa, y la pagina deja de verse como una fila de
  // acordeones todos iguales. Por defecto false: mantiene el comportamiento de siempre
  // (colapsado, gris) para no romper a quien ya usaba este componente.
  defaultOpen?: boolean;
}) {
  const [search, setSearch] = useState("");

  const term = search.trim().toLowerCase();
  const filtered = term ? statDefs.filter((d) => t(`stat.${d.key}`).toLowerCase().includes(term)) : null;

  function renderStatRow(key: string) {
    const checked = filters.some((f) => f.key === key);
    return (
      <label
        key={key}
        className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 transition ${
          checked ? "bg-accent-soft" : "hover:bg-surface-hover"
        }`}
      >
        <input type="checkbox" checked={checked} onChange={() => onToggle(key)} className="h-4 w-4 shrink-0 accent-accent" />
        <span className={`text-sm ${checked ? "text-accent" : "text-text"}`}>{t(`stat.${key}`)}</span>
      </label>
    );
  }

  return (
    <details
      open={defaultOpen}
      className={`group mt-3 border transition ${
        defaultOpen ? "panel-angular-md glow-drop-accent border-line bg-surface" : "rounded-xl border-line"
      }`}
    >
      <summary
        className={`flex cursor-pointer list-none items-center justify-between gap-2 px-3.5 py-2.5 [&::-webkit-details-marker]:hidden ${
          defaultOpen ? "font-display text-base font-semibold text-accent bg-accent-soft/40 border-b border-line" : "text-sm text-text"
        }`}
      >
        <span className="flex items-center gap-2">
          <svg
            width="9"
            height="9"
            viewBox="0 0 9 9"
            fill="none"
            className={`shrink-0 transition-transform group-open:rotate-90 ${defaultOpen ? "text-accent" : "text-text-dim"}`}
          >
            <path d="M1.5 0.5L7.5 4.5L1.5 8.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {t(titleKey)}
        </span>
        {filters.length > 0 && <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs text-accent">{filters.length}</span>}
      </summary>

      <div className="flex flex-col gap-3 border-t border-line p-3.5">
        <p className="text-xs text-text-dim">{t(hintKey)}</p>

        <div className="flex items-center gap-2 rounded-lg border border-line bg-bg px-3 py-2 transition focus-within:border-accent">
          <SearchIcon />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t(searchPlaceholderKey)}
            className="w-full bg-transparent text-sm text-text outline-none placeholder:text-text-dim"
          />
        </div>

        {filtered ? (
          <div className="grid max-h-56 grid-cols-1 gap-0.5 overflow-y-auto rounded-xl border border-line bg-bg p-1.5 sm:grid-cols-2">
            {filtered.length === 0 ? (
              <p className="col-span-full px-3 py-4 text-center text-sm text-text-dim">{t(noMatchesKey)}</p>
            ) : (
              filtered.map((d) => renderStatRow(d.key))
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            {groups.map((group) => {
              const defs = statDefs.filter((d) => d.group === group);
              const selectedInGroup = defs.filter((d) => filters.some((f) => f.key === d.key)).length;
              return (
                <details key={group} className="group/g rounded-xl border border-line bg-bg">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2 text-sm text-text [&::-webkit-details-marker]:hidden">
                    <span className="flex items-center gap-2">
                      <svg width="9" height="9" viewBox="0 0 9 9" fill="none" className="shrink-0 text-text-dim transition-transform group-open/g:rotate-90">
                        <path d="M1.5 0.5L7.5 4.5L1.5 8.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      {t(`group.${group}`)}
                      <span className="text-xs text-text-dim">({defs.length})</span>
                    </span>
                    {selectedInGroup > 0 && <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs text-accent">{selectedInGroup}</span>}
                  </summary>
                  <div className="grid grid-cols-1 gap-0.5 border-t border-line p-1.5 sm:grid-cols-2">
                    {defs.map((d) => renderStatRow(d.key))}
                  </div>
                </details>
              );
            })}
          </div>
        )}

        {filters.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {filters.map((filter) => (
              <div key={filter.key} className="flex items-center gap-2 rounded-lg border border-accent bg-accent-soft px-2.5 py-1.5">
                <span className="text-xs font-medium text-text">{t(`stat.${filter.key}`)}</span>
                <input
                  type="number"
                  min={0}
                  placeholder={t("min")}
                  value={filter.min || ""}
                  onChange={(e) => onUpdateMin(filter.key, Number.isNaN(e.target.valueAsNumber) ? 0 : e.target.valueAsNumber)}
                  className="w-16 rounded border border-line bg-surface px-1.5 py-0.5 font-data text-xs text-text tabular outline-none transition focus:border-accent placeholder:font-sans"
                />
                <button type="button" onClick={() => onToggle(filter.key)} aria-label={t("removeFilter")} className="text-text-dim transition hover:text-epic">
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </details>
  );
}
