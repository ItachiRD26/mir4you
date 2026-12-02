"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import type {
  CodexCategory,
  CosmicHarmonyCircle,
  DragonArtifactHole,
  EquippedPiece,
  GearPiece,
  LoadoutSet,
  MaterialBreakdown,
  MatchItem,
  PotentialInfo,
  PuzzleProgress,
  RelicInfo,
  SkillInfo,
  SpiritInfo,
  TrainingManual,
} from "@/lib/types";
import { CLASS_LABELS, CloseIcon, ExternalLinkIcon, GRADE_STYLES, ItemHoverCard, ItemSlot, RESOURCE_LABELS } from "@/app/shared";
import { Link } from "@/i18n/navigation";
import FavoriteButton from "@/app/FavoriteButton";

interface AnalysisResult {
  seq: string;
  nivel: number;
  clase: number;
  servidor: string;
  stillListed: boolean;
  slotsUsed: number;
  gear: GearPiece[];
  looseGear: GearPiece[];
  dragonArtifact: EquippedPiece[];
  teWeapons: EquippedPiece[];
  magicStoneSets: LoadoutSet[];
  mysticalPieceSets: LoadoutSet[];
  potential: PotentialInfo;
  training: TrainingManual[];
  codex: CodexCategory[];
  spirit: SpiritInfo;
  resources: Record<string, number>;
  tradeableItems: MatchItem[];
  craftingMaterials: MaterialBreakdown[];
  cosmicHarmony: CosmicHarmonyCircle[];
  dragonArtifactHoles: DragonArtifactHole[];
  magicOrb: EquippedPiece[];
  relics: RelicInfo[];
  skills: SkillInfo[];
  transferenceEquipment: EquippedPiece[];
  puzzles: PuzzleProgress[];
  lastSale: { priceWemix: number; tradeTimestamp: number } | null;
  precio_usd: number;
  last_sale_usd: number | null;
  summaryUnavailable: boolean;
}

function SearchIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
      <circle cx="6.5" cy="6.5" r="4.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M10 10l3 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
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

// Fila densa icono+nombre+cantidad para grids de inventario (tickets/comerciables/
// materiales) -- reemplaza IconGridTile (tile cuadrada de 48px+padding) en esta pagina:
// el dueño pidio explicitamente achicar el espacio que ocupan los materiales, y una fila
// de ~30px de alto cabe muchas mas por pantalla que una tile cuadrada grande. IconGridTile
// sigue existiendo en shared.tsx para quien la use (buscar/*), esto es aditivo, no la
// reemplaza ahi. Icono subido de 18px a 22px y el preview al pasar el mouse agregado via
// ItemHoverCard (dic 2026, pedido del dueño: nombres truncados con "..." son dificiles de
// leer en una fila tan angosta -- el preview muestra el nombre completo sin truncar).
function CompactItemRow({
  iconUrl,
  label,
  grade,
  quantity,
  comerciable,
}: {
  iconUrl: string;
  label: string;
  grade?: string;
  quantity: number;
  comerciable?: boolean;
}) {
  const border = (grade && GRADE_STYLES[grade]?.border) || "border-line";
  const title = comerciable === undefined ? label : `${label} (${comerciable ? "comerciable" : "bound"}, inferido)`;
  return (
    <ItemHoverCard iconUrl={iconUrl} label={label} grade={grade} quantity={quantity} comerciable={comerciable}>
      <div title={title} className={`flex items-center gap-1.5 rounded-md border bg-bg px-1.5 py-1.5 ${border}`}>
        <div className="flex h-6 w-6 shrink-0 items-center justify-center">
          <Image src={iconUrl} alt={label} width={22} height={22} unoptimized className="h-full w-full object-contain" />
        </div>
        <span className="min-w-0 flex-1 truncate text-[11px] text-text-dim">{label}</span>
        {comerciable !== undefined && (
          <span className={`h-2 w-2 shrink-0 rounded-full border border-bg ${comerciable ? "bg-positive" : "bg-text-dim"}`} />
        )}
        <span className="shrink-0 font-data text-[11px] font-semibold text-text tabular">×{quantity.toLocaleString("es")}</span>
      </div>
    </ItemHoverCard>
  );
}

// Grid de CompactItemRow con tope de N inline + boton "Ver todos" que abre un modal con
// el resto -- mismo patron que app/ResultsList.tsx (8 inline + modal) ya probado en las
// pantallas de busqueda para el mismo problema ("demasiados items, mostrar algunos +
// expandir"), adaptado aca a filas densas en vez de tarjetas completas.
function ExpandableItemGrid<T>({
  items,
  getKey,
  renderRow,
  initialCount = 16,
  viewAllLabel,
  modalTitle,
  closeLabel,
}: {
  items: T[];
  getKey: (item: T, index: number) => string;
  renderRow: (item: T) => ReactNode;
  initialCount?: number;
  viewAllLabel: string;
  modalTitle: string;
  closeLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const visible = items.slice(0, initialCount);
  const hasMore = items.length > initialCount;
  const gridClass = "grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-4";

  return (
    <>
      <div className={gridClass}>
        {visible.map((item, i) => (
          <div key={getKey(item, i)}>{renderRow(item)}</div>
        ))}
      </div>

      {hasMore && (
        <div className="mt-2.5 flex justify-center">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="rounded-full border border-line px-3 py-1.5 text-xs text-text-dim transition hover:border-accent hover:text-accent"
          >
            {viewAllLabel}
          </button>
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <div className="relative z-10 flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-line bg-surface">
            <div className="flex shrink-0 items-center justify-between border-b border-line px-5 py-4">
              <h2 className="font-display text-base text-text">{modalTitle}</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={closeLabel}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-text-dim transition hover:bg-surface-hover hover:text-text"
              >
                <CloseIcon />
              </button>
            </div>
            <div className={`overflow-y-auto p-3 ${gridClass}`}>
              {items.map((item, i) => (
                <div key={getKey(item, i)}>{renderRow(item)}</div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function AnalizarForm() {
  const t = useTranslations("Analizar");
  const searchParams = useSearchParams();
  const seqFromUrl = searchParams.get("seq");
  const [input, setInput] = useState(seqFromUrl ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paywalled, setPaywalled] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  async function analyze(overrideValue?: string) {
    const value = (overrideValue ?? input).trim();
    if (!value) return;
    setLoading(true);
    setError(null);
    setPaywalled(false);
    setResult(null);
    try {
      const res = await fetch(`/api/analyze?seq=${encodeURIComponent(value)}`, { cache: "no-store" });
      const data = await res.json();
      if (res.status === 402) {
        setPaywalled(true);
        return;
      }
      if (!res.ok) throw new Error(data.error ?? t("errorGeneric"));
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  // Pedido explicito del dueño: poder analizar una cuenta directo desde el Overview sin
  // tener que copiar/pegar el link a mano -- el boton "Analizar" de ahi navega a
  // /analizar?seq={id} y esto dispara el analisis solo apenas carga la pagina, en vez de
  // obligar a tocar el boton de nuevo. Solo una vez por valor de seq (no cada render).
  // Disparar un fetch (que arranca poniendo loading=true) cuando cambia el parametro de
  // la URL es exactamente el patron correcto aca, no un bug -- no hay forma de evitarlo
  // sin inventar una vuelta extra solo para callar el lint.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (seqFromUrl) analyze(seqFromUrl);
    // analyze se omite a proposito de las dependencias -- es una nueva funcion en cada
    // render, incluirla dispararia el efecto (y el fetch) en bucle.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seqFromUrl]);

  const totalTradeable = result?.tradeableItems.reduce((sum, i) => sum + i.cantidad, 0) ?? 0;
  const resourceEntries = result ? Object.entries(result.resources).filter(([, v]) => v > 0) : [];

  // Tickets (invocacion, fisura/cuadrado, intercambio, etc.) se muestran aparte, al lado
  // de los recursos, en vez de perdidos en el grid general de materiales. Orden por
  // rareza (desc) y luego por cantidad (desc) -- lo mas valioso/escaso primero -- y se
  // descarta cualquier entrada en 0 (no debe ocupar espacio visual si no hay nada).
  const byGradeThenQty = (a: { grado: string; comerciable: number; bound: number }, b: { grado: string; comerciable: number; bound: number }) =>
    Number(b.grado) - Number(a.grado) || b.comerciable + b.bound - (a.comerciable + a.bound);

  const ticketItems = (result?.craftingMaterials.filter((m) => /ticket/i.test(m.nombre) && m.comerciable + m.bound > 0) ?? []).sort(
    byGradeThenQty,
  );
  const materialItems = (result?.craftingMaterials.filter((m) => !/ticket/i.test(m.nombre) && m.comerciable + m.bound > 0) ?? []).sort(
    byGradeThenQty,
  );
  const tradeableItemsSorted = (result?.tradeableItems.filter((it) => it.cantidad > 0) ?? []).sort(
    (a, b) => Number(b.grado) - Number(a.grado) || b.cantidad - a.cantidad,
  );

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-5 py-6 sm:py-8">
      {/* Buscador centrado con caption -- pedido explicito del dueño, nov 2026: "pon el
          buscador en el centro con un caption y tal". Antes el input vivia pegado a la
          izquierda sin ningun titulo/explicacion arriba (title/subtitle ya existian en
          las traducciones pero no se usaban en esta pagina). */}
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-2 text-center">
        <h1 className="font-headline text-2xl tracking-tight text-text">{t("title")}</h1>
        <p className="text-sm text-text-dim">{t("subtitle")}</p>
        <div className="mt-2 flex w-full gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && analyze()}
            placeholder={t("placeholder")}
            className="flex-1 rounded-lg border border-line bg-surface px-4 py-3 text-sm text-text outline-none transition focus:border-accent"
          />
          <button
            onClick={() => analyze()}
            disabled={loading || !input.trim()}
            className="flex shrink-0 items-center gap-2 rounded-lg border border-accent bg-accent-soft px-5 py-3 text-sm font-medium text-accent transition hover:bg-accent hover:text-bg disabled:cursor-not-allowed disabled:opacity-50"
          >
            <SearchIcon />
            {t("analyze")}
          </button>
        </div>
      </div>

      {/* Ventanita de carga -- pedido explicito del dueño: "cuando ingresen el url salga
          una ventanita de carga que diga analizando cuenta....." -- antes el unico
          indicio de carga era el texto del boton cambiando a "Analizando...", facil de
          no notar. */}
      {loading && (
        <div className="mx-auto flex w-full max-w-sm flex-col items-center gap-3 rounded-2xl border border-line bg-surface px-6 py-8 text-center">
          <span className="h-6 w-6 animate-spin rounded-full border-2 border-line border-t-accent" />
          <p className="text-sm font-medium text-text">{t("analyzing")}</p>
        </div>
      )}

      {error && <div className="rounded-xl border border-epic bg-epic-soft px-4 py-3 text-sm text-text">{error}</div>}

      {paywalled && (
        <div className="rounded-2xl border border-new bg-new-soft px-6 py-5 text-sm text-text">
          {t("paywallText")}{" "}
          <Link href="/cuenta" className="text-accent hover:underline">
            {t("paywallCta")}
          </Link>{" "}
          {t("paywallSuffix")}
        </div>
      )}

      {result && (
        <>
          {/* Identidad + todo lo "equipado" (gear, Dragon Artifact, armas TE, Magic Orb,
              Equipo de Transferencia, suelto) como filas en una sola seccion -- Magic Orb
              y Equipo de Transferencia se mudaron aca desde sus propias secciones de
              pagina completa: son listas planas de piezas equipadas, exactamente la misma
              forma que las filas que ya vivian aca, asi que tener una seccion+card entera
              para cada una era puro peso muerto. Si estan vacias, simplemente no aparecen
              (igual que ya pasaba con Dragon Artifact/TE/suelto). */}
          <section className="rounded-2xl border border-line bg-surface px-6 py-6 sm:px-8 sm:py-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="font-data text-2xl text-accent tabular">${result.precio_usd.toFixed(2)}</span>
                <span className="text-sm text-text-dim">
                  {t("levelAbbrev")} {result.nivel}
                </span>
                <span className="text-sm text-text-dim">{CLASS_LABELS[result.clase] ?? result.clase}</span>
                {result.servidor && <span className="text-sm text-text-dim">{result.servidor}</span>}
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`rounded-full border px-3 py-1 text-xs ${
                    result.stillListed
                      ? "border-positive bg-positive-soft text-positive"
                      : "border-epic bg-epic-soft text-epic"
                  }`}
                >
                  {result.stillListed ? t("stillListed") : t("notListed")}
                </span>
                <FavoriteButton
                  listingSeq={result.seq}
                  url={`https://www.xdraco.com/nft/trade/${result.seq}`}
                  nivel={result.nivel}
                  clase={result.clase}
                  servidor={result.servidor}
                  precioUsd={result.precio_usd}
                />
                <a
                  href={`https://www.xdraco.com/nft/trade/${result.seq}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="xdraco"
                  className="text-text-dim transition hover:text-accent"
                >
                  <ExternalLinkIcon />
                </a>
              </div>
            </div>

            {/* Pedido del dueño, dic 2026: "no puedes tomar el id del url y mostrar toda
                la info de la cuenta que esta guardada en la base de datos y ya?" -- cuando
                el resumen puntual (nombre/equipo puesto) no se pudo traer en vivo pero la
                cuenta YA estaba en nuestro catalogo, analyzeCharacter arma el resto del
                analisis igual con lo que ya tenemos guardado (ver summaryUnavailable en
                lib/scraper.ts) en vez de fallar del todo. Esto avisa que falta justo ESE
                dato puntual, no que el resto sea menos confiable. */}
            {result.summaryUnavailable && (
              <p className="mt-4 rounded-lg border border-line bg-bg px-3 py-2 text-xs text-text-dim">
                {t("summaryUnavailableNotice")}
              </p>
            )}

            <div className="mt-6 flex flex-wrap gap-x-10 gap-y-4 border-t border-line pt-5">
              <div>
                <div className="font-display text-3xl text-positive tabular">{totalTradeable.toLocaleString("es")}</div>
                <div className="mt-1 text-sm text-text-dim">{t("totalTradeable")}</div>
              </div>
              <div>
                <div className="font-data text-lg text-text tabular">{result.slotsUsed}</div>
                <div className="text-sm text-text-dim">{t("slotsUsed")}</div>
              </div>
              <div>
                <div className="font-data text-lg text-text tabular">{result.tradeableItems.length}</div>
                <div className="text-sm text-text-dim">{t("distinctItems")}</div>
              </div>
              {result.lastSale && (
                <div>
                  <div className="font-data text-lg text-text tabular">
                    {result.lastSale.priceWemix.toLocaleString("es")} WEMIX
                    {result.last_sale_usd !== null && (
                      <span className="ml-1.5 text-sm text-text-dim">
                        {t("lastSaleUsdApprox", { amount: result.last_sale_usd.toFixed(2) })}
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-text-dim">
                    {t("lastSaleLabel")} ·{" "}
                    {t("lastSaleDate", {
                      date: new Date(result.lastSale.tradeTimestamp * 1000).toLocaleDateString("es"),
                    })}
                  </div>
                </div>
              )}
            </div>

            {result.gear.length > 0 && (
              <div className="mt-6 flex items-start gap-2 border-t border-line pt-5">
                <span className="shrink-0 pt-1.5 text-xs text-text-dim">{t("equipped")}</span>
                <div className="flex flex-wrap gap-1.5">
                  {result.gear.map((g, i) => (
                    <ItemSlot key={i} iconUrl={g.icono} label={g.nombre} grade={g.grado} tier={g.tier} comerciable={g.comerciable} />
                  ))}
                </div>
              </div>
            )}

            {result.dragonArtifact.length > 0 && (
              <div className="mt-4 flex items-start gap-2">
                <span className="shrink-0 pt-1.5 text-xs text-text-dim">{t("dragonArtifact")}</span>
                <div className="flex flex-wrap gap-1.5">
                  {result.dragonArtifact.map((g, i) => (
                    <ItemSlot key={i} iconUrl={g.icono} label={g.nombre} grade={g.grado} />
                  ))}
                </div>
              </div>
            )}

            {result.teWeapons.length > 0 && (
              <div className="mt-4 flex items-start gap-2">
                <span className="shrink-0 pt-1.5 text-xs text-text-dim">{t("teWeapons")}</span>
                <div className="flex flex-wrap gap-1.5">
                  {result.teWeapons.map((g, i) => (
                    <ItemSlot key={i} iconUrl={g.icono} label={g.nombre} grade={g.grado} />
                  ))}
                </div>
              </div>
            )}

            {result.magicOrb.length > 0 && (
              <div className="mt-4 flex items-start gap-2">
                <span className="shrink-0 pt-1.5 text-xs text-text-dim">{t("magicOrbSectionTitle")}</span>
                <div className="flex flex-wrap gap-1.5">
                  {result.magicOrb.map((g, i) => (
                    <ItemSlot key={i} iconUrl={g.icono} label={g.nombre} grade={g.grado} />
                  ))}
                </div>
              </div>
            )}

            {result.transferenceEquipment.length > 0 && (
              <div className="mt-4 flex items-start gap-2">
                <span className="shrink-0 pt-1.5 text-xs text-text-dim">{t("transferenceEquipmentSectionTitle")}</span>
                <div className="flex flex-wrap gap-1.5">
                  {result.transferenceEquipment.map((g, i) => (
                    <ItemSlot key={i} iconUrl={g.icono} label={g.nombre} grade={g.grado} />
                  ))}
                </div>
              </div>
            )}

            {(result.looseGear ?? []).length > 0 && (
              <div className="mt-4 flex items-start gap-2">
                <span className="shrink-0 pt-1.5 text-xs text-text-dim">{t("loose")}</span>
                <div className="flex flex-wrap gap-1.5">
                  {(result.looseGear ?? []).map((g, i) => (
                    <ItemSlot key={i} iconUrl={g.icono} label={g.nombre} grade={g.grado} tier={g.tier} comerciable={g.comerciable} />
                  ))}
                </div>
              </div>
            )}

            <div className="mt-4 flex items-start gap-2 border-t border-line pt-4">
              <span className="shrink-0 pt-1.5 text-xs text-text-dim">{t("dragonArtifactHoles")}</span>
              {result.dragonArtifactHoles.length === 0 ? (
                <p className="pt-1.5 text-xs text-text-dim">{t("noDragonArtifactHoles")}</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {result.dragonArtifactHoles.map((h) => (
                    <div
                      key={h.hole}
                      className="flex items-center gap-1.5 rounded-md border border-line bg-bg px-2.5 py-1.5 text-xs"
                    >
                      <span className="text-text-dim">{t("holeLabel", { n: h.hole })}</span>
                      <span className="font-data text-text tabular">
                        {t("gradeAbbrev")} {h.grade}
                      </span>
                      <span className="font-data text-text-dim tabular">×{h.count}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {(result.gear.length > 0 || (result.looseGear ?? []).length > 0) && (
              <p className="mt-3 flex items-center gap-3 text-xs text-text-dim">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-positive" /> {t("tradeableInferred")}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-text-dim" /> {t("boundInferred")}
                </span>
              </p>
            )}

            {resourceEntries.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-5">
                {resourceEntries.map(([key, value]) => (
                  <span
                    key={key}
                    className="rounded-full border border-line bg-bg px-3 py-1 font-data text-xs text-text-dim tabular"
                  >
                    {RESOURCE_LABELS[key] ?? key}: {value.toLocaleString("es")}
                  </span>
                ))}
              </div>
            )}

            {ticketItems.length > 0 && (
              <div className={resourceEntries.length > 0 ? "mt-4" : "mt-5 border-t border-line pt-5"}>
                <p className="mb-2 text-xs text-text-dim">{t("ticketsLabel")}</p>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-5">
                  {ticketItems.map((m, i) => (
                    <CompactItemRow
                      key={i}
                      iconUrl={m.icono}
                      label={m.nombre}
                      grade={m.grado}
                      quantity={m.comerciable + m.bound}
                      comerciable={m.comerciable > 0}
                    />
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Progreso: Potential, Codex, Cosmic Harmony y Puzzle son todas "una pila de
              barras de progreso" -- misma forma exacta de contenido. Antes eran 3 cards
              sueltas (Potential/Training/Codex en una fila, Cosmic Harmony/Relic en otra,
              Puzzle detras de un <details>) repitiendo header+borde+padding por cada una
              para, en el fondo, 2-4 barritas. Ahora es 1 sola card con 4 celdas divididas
              por una linea fina en vez de 4 bordes completos. Potential se omite por
              completo si no hay datos (igual que antes: nunca mostro "sin datos"). */}
          <section className="rounded-2xl border border-line bg-surface">
            <div className="border-b border-line px-6 py-3">
              <h2 className="font-display text-lg text-text">{t("progressSectionTitle")}</h2>
            </div>
            <div className="grid grid-cols-1 divide-y divide-line sm:grid-cols-2 sm:divide-x lg:grid-cols-4">
              {result.potential.totalMax > 0 && (
                <div className="px-5 py-5">
                  <h3 className="text-sm font-medium text-text">{t("potentialSectionTitle")}</h3>
                  <div className="mt-3 flex flex-col gap-3">
                    <ProgressBar value={result.potential.total} max={result.potential.totalMax} label={t("potentialTotal")} />
                    <ProgressBar value={result.potential.hunting} max={result.potential.huntingMax} label={t("potentialHunting")} />
                    <ProgressBar value={result.potential.pvp} max={result.potential.pvpMax} label={t("potentialPvp")} />
                    <ProgressBar
                      value={result.potential.secondary}
                      max={result.potential.secondaryMax}
                      label={t("potentialSecondary")}
                    />
                  </div>
                </div>
              )}

              <div className="px-5 py-5">
                <h3 className="text-sm font-medium text-text">{t("codexSectionTitle")}</h3>
                {result.codex.length === 0 ? (
                  <p className="mt-2 text-xs text-text-dim">{t("noCodex")}</p>
                ) : (
                  <div className="mt-3 flex flex-col gap-3">
                    {result.codex.map((c, i) => (
                      <ProgressBar key={i} value={c.completado} max={c.total} label={c.nombre} />
                    ))}
                  </div>
                )}
              </div>

              <div className="px-5 py-5">
                <h3 className="text-sm font-medium text-text">{t("cosmicHarmonySectionTitle")}</h3>
                {result.cosmicHarmony.length === 0 ? (
                  <p className="mt-2 text-xs text-text-dim">{t("noCosmicHarmony")}</p>
                ) : (
                  <div className="mt-3 flex flex-col gap-3">
                    {result.cosmicHarmony.map((c) => (
                      <ProgressBar key={c.circle} value={c.value} max={c.total} label={t("cosmicHarmonyCircle", { n: c.circle })} />
                    ))}
                  </div>
                )}
              </div>

              <div className="px-5 py-5">
                <h3 className="text-sm font-medium text-text">{t("puzzleSectionTitle")}</h3>
                {result.puzzles.length === 0 ? (
                  <p className="mt-2 text-xs text-text-dim">{t("noPuzzle")}</p>
                ) : (
                  <div className="mt-3 flex flex-col gap-3">
                    {result.puzzles.map((p, i) => (
                      <ProgressBar key={i} value={p.completado} max={p.total} label={p.nombre} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Detalle: Entrenamiento, Skills y Relics son todas "lista de nombre: valor" --
              misma forma de contenido, mismo tratamiento que Progreso arriba. */}
          <section className="rounded-2xl border border-line bg-surface">
            <div className="border-b border-line px-6 py-3">
              <h2 className="font-display text-lg text-text">{t("detailSectionTitle")}</h2>
            </div>
            <div className="grid grid-cols-1 divide-y divide-line sm:grid-cols-3 sm:divide-x">
              <div className="px-5 py-5">
                <h3 className="text-sm font-medium text-text">{t("trainingSectionTitle")}</h3>
                {result.training.length === 0 ? (
                  <p className="mt-2 text-xs text-text-dim">{t("noTraining")}</p>
                ) : (
                  <div className="mt-3 flex flex-col gap-1.5">
                    {result.training.map((m, i) => (
                      <div key={i} className="flex items-center justify-between gap-2 text-sm">
                        <span className="truncate text-text-dim">{m.nombre}</span>
                        <span className="font-data text-text tabular">{m.nivel}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="px-5 py-5">
                <h3 className="text-sm font-medium text-text">{t("skillsSectionTitle")}</h3>
                {result.skills.length === 0 ? (
                  <p className="mt-2 text-xs text-text-dim">{t("noSkills")}</p>
                ) : (
                  <div className="mt-3 flex flex-col gap-1.5">
                    {result.skills.map((s, i) => (
                      <div key={i} className="flex items-center justify-between gap-2 text-sm">
                        <span className="truncate text-text-dim">{s.nombre}</span>
                        <span className="font-data text-text tabular">{s.nivel}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="px-5 py-5">
                <h3 className="text-sm font-medium text-text">{t("relicSectionTitle")}</h3>
                {result.relics.length === 0 ? (
                  <p className="mt-2 text-xs text-text-dim">{t("noRelic")}</p>
                ) : (
                  <div className="mt-3 flex flex-col gap-1.5">
                    {result.relics.map((r, i) => (
                      <div key={i} className="flex items-center justify-between gap-2 text-sm">
                        <span className="truncate text-text-dim">{r.nombre}</span>
                        <span className="font-data text-text tabular">{r.grado ?? "—"}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-surface">
            <div className="border-b border-line px-6 py-3">
              <h2 className="font-display text-lg text-text">{t("spiritSectionTitle")}</h2>
            </div>
            {result.spirit.setsEquipados.length === 0 && result.spirit.coleccion.length === 0 ? (
              <p className="px-6 py-4 text-xs text-text-dim">{t("noSpirit")}</p>
            ) : (
              <div className="flex flex-col gap-4 px-6 py-5">
                {result.spirit.coleccion.length > 0 && (
                  <p className="text-xs text-text-dim">{t("spiritCollection", { count: result.spirit.coleccion.length })}</p>
                )}
                {result.spirit.setsEquipados.map((set, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <span className="shrink-0 pt-1.5 text-xs text-text-dim">{t("spiritSet", { n: i + 1 })}</span>
                    <div className="flex flex-wrap gap-1.5">
                      {set.map((portrait, j) => (
                        <ItemSlot key={j} iconUrl={portrait.icono} label={portrait.nombre} grade={String(portrait.grado)} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Equipamiento magico: Magic Stone y Mystical Piece son ambas "sets nombrados
              de piezas equipadas" -- se fusionan en 1 card con 2 columnas en vez de 2
              cards sueltas. Magic Orb (lista plana, no por sets) se mudo al header. */}
          <section className="rounded-2xl border border-line bg-surface">
            <div className="border-b border-line px-6 py-3">
              <h2 className="font-display text-lg text-text">{t("magicEquipmentSectionTitle")}</h2>
            </div>
            <div className="grid grid-cols-1 divide-y divide-line sm:grid-cols-2 sm:divide-x">
              <div className="px-5 py-5">
                <h3 className="text-sm font-medium text-text">{t("magicStoneSectionTitle")}</h3>
                {result.magicStoneSets.length === 0 ? (
                  <p className="mt-2 text-xs text-text-dim">{t("noMagicStone")}</p>
                ) : (
                  <div className="mt-3 flex flex-col gap-4">
                    {result.magicStoneSets.map((set, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <span className="shrink-0 pt-1.5 text-xs text-text-dim">{set.nombre}</span>
                        <div className="flex flex-wrap gap-1.5">
                          {set.piezas.map((p, j) => (
                            <ItemSlot key={j} iconUrl={p.icono} label={p.nombre} grade={p.grado} />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="px-5 py-5">
                <h3 className="text-sm font-medium text-text">{t("mysticalPieceSectionTitle")}</h3>
                {result.mysticalPieceSets.length === 0 ? (
                  <p className="mt-2 text-xs text-text-dim">{t("noMysticalPiece")}</p>
                ) : (
                  <div className="mt-3 flex flex-col gap-4">
                    {result.mysticalPieceSets.map((set, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <span className="shrink-0 pt-1.5 text-xs text-text-dim">{set.nombre}</span>
                        <div className="flex flex-wrap gap-1.5">
                          {set.piezas.map((p, j) => (
                            <ItemSlot key={j} iconUrl={p.icono} label={p.nombre} grade={p.grado} />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Inventario: Objetos comerciables + Materiales eran 2 cards completas, cada
              una con un grid de IconGridTile (tiles cuadradas de ~48px+padding) -- el
              problema #1 que señalo el dueño. Ahora es 1 card con 2 subsecciones, cada
              una con CompactItemRow (filas densas) ordenadas por rareza/cantidad
              descendente y topeadas a 16 inline + "Ver todos" (mismo patron de
              ResultsList ya usado en busqueda). */}
          <section className="rounded-2xl border border-line bg-surface">
            <div className="border-b border-line px-6 py-3">
              <h2 className="font-display text-lg text-text">{t("inventorySectionTitle")}</h2>
            </div>
            <div className="divide-y divide-line">
              <div className="px-6 py-5">
                <h3 className="text-sm font-medium text-text">{t("tradeableSectionTitle")}</h3>
                <p className="mt-1 text-xs text-text-dim">{t("tradeableSectionSubtitle")}</p>
                {tradeableItemsSorted.length === 0 ? (
                  <p className="mt-3 text-xs text-text-dim">{t("noTradeable")}</p>
                ) : (
                  <div className="mt-3">
                    <ExpandableItemGrid
                      items={tradeableItemsSorted}
                      getKey={(it, i) => `${it.nombre}-${it.grado}-${i}`}
                      renderRow={(it) => <CompactItemRow iconUrl={it.icono} label={it.nombre} grade={it.grado} quantity={it.cantidad} />}
                      viewAllLabel={t("viewAllItems", { count: tradeableItemsSorted.length })}
                      modalTitle={t("allItemsTitle")}
                      closeLabel={t("close")}
                    />
                  </div>
                )}
              </div>

              <div className="px-6 py-5">
                <h3 className="text-sm font-medium text-text">{t("materialsSectionTitle")}</h3>
                <p className="mt-1 text-xs text-text-dim">{t("materialsSectionSubtitle")}</p>
                {materialItems.length === 0 ? (
                  <p className="mt-3 text-xs text-text-dim">{t("noMaterials")}</p>
                ) : (
                  <div className="mt-3">
                    <ExpandableItemGrid
                      items={materialItems}
                      getKey={(m, i) => `${m.nombre}-${m.grado}-${i}`}
                      renderRow={(m) => (
                        <CompactItemRow
                          iconUrl={m.icono}
                          label={m.nombre}
                          grade={m.grado}
                          quantity={m.comerciable + m.bound}
                          comerciable={m.comerciable > 0}
                        />
                      )}
                      viewAllLabel={t("viewAllItems", { count: materialItems.length })}
                      modalTitle={t("allItemsTitle")}
                      closeLabel={t("close")}
                    />
                  </div>
                )}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default function AnalizarPage() {
  return (
    <Suspense>
      <AnalizarForm />
    </Suspense>
  );
}
