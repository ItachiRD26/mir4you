import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { CLASS_ACCENT, CLASS_LABELS, classThumb, ExternalLinkIcon, gradeForPowerScore } from "@/app/shared";
import { AnalyzeIcon } from "@/app/CategoryIcons";
import type { CombatStats, ListCandidate } from "@/lib/types";

// Tarjeta "coleccionable" para el resumen del dashboard (pedido del dueño, dic 2026, con
// captura de referencia: retrato en marco de diamante, cinta de "Listado", stats en
// grilla). Pedido explicitamente SOLO para esta seccion (Resumen -- "Ultimas publicadas"),
// no para Analizar/Favoritos/busquedas, que se quedan con su propio formato de fila.
//
// Deliberadamente NO incluye varias cosas de la referencia: el countdown de tiempo
// restante y la paginacion de varias fotos (la API de MIR4 no nos da ninguno de los dos --
// solo tenemos un thumbnail generico por clase+grado, no fotos reales por cuenta, y nft/
// lists no trae tiempo restante de publicacion), el apodo en tailandes de la referencia
// (es el nombre puntual de ESA cuenta de ejemplo, no un campo que tengamos), "AI Estimado"
// (no es una funcion que exista en el producto), y los contadores de Espiritus/Items/
// Codice + el bloque de "Activos" (vienen del detalle cacheado, que para las publicaciones
// MAS NUEVAS todavia no llego a procesarse -- mostrarlos aca los dejaria vacios la mayoria
// de las veces). Los 6 stats de combate de la grilla son los reales que ya trae nft/lists
// (HP/MP/Ataque y Defensa Fisica/Magica) -- la referencia mostraba Precision/Crit/Evasion,
// que no confirmamos que existan en los datos que tenemos.
const STAT_KEYS: { key: keyof CombatStats; label: string }[] = [
  { key: "hp", label: "HP" },
  { key: "mp", label: "MP" },
  { key: "physAtk", label: "At. Físico" },
  { key: "spellAtk", label: "At. Mágico" },
  { key: "physDef", label: "Def. Física" },
  { key: "spellDef", label: "Def. Mágica" },
];

export default function LatestListingCard({
  candidate,
  priceUsd,
  listedLabel,
  analyzeLabel,
}: {
  candidate: ListCandidate;
  priceUsd: number;
  listedLabel: string;
  analyzeLabel: string;
}) {
  const accent = CLASS_ACCENT[candidate.classId] ?? "#6b7280";
  const label = CLASS_LABELS[candidate.classId] ?? String(candidate.classId);
  const thumb = classThumb(candidate.classId, gradeForPowerScore(candidate.powerScore));

  return (
    <div
      className="panel-angular-sm relative flex flex-col overflow-hidden border border-line bg-surface"
      style={{
        backgroundImage: `linear-gradient(150deg, color-mix(in srgb, ${accent} 18%, var(--surface)) 0%, var(--surface) 70%)`,
      }}
    >
      {/* Cinta "Listado" -- mismo recurso visual que la referencia, pero solo confirma
          que esto es un listado activo (todo lo que muestra esta seccion lo es), no un
          dato de rareza. */}
      <div
        className="absolute -left-11 top-3 w-36 -rotate-45 py-0.5 text-center text-[10px] font-bold uppercase tracking-wide text-accent-ink"
        style={{ background: accent }}
      >
        {listedLabel}
      </div>

      <div className="flex items-center justify-end gap-1.5 px-3 pt-3">
        {/* Antes toda la fila era un solo <a> hacia xdraco -- pedido explicito del dueño:
            poder analizarla directo desde aca, sin tener que salir a xdraco primero.
            /analizar?seq= precarga y dispara el analisis solo (ver useEffect en
            analizar/page.tsx). */}
        <Link
          href={`/analizar?seq=${candidate.id}`}
          aria-label={analyzeLabel}
          title={analyzeLabel}
          className="rounded-full border border-line bg-bg/60 p-1.5 text-text-dim backdrop-blur transition hover:border-accent hover:text-accent"
        >
          <AnalyzeIcon className="h-3.5 w-3.5" />
        </Link>
        <a
          href={candidate.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="xdraco"
          title="xdraco"
          className="rounded-full border border-line bg-bg/60 p-1.5 text-text-dim backdrop-blur transition hover:border-accent hover:text-accent"
        >
          <ExternalLinkIcon className="h-3.5 w-3.5" />
        </a>
      </div>

      <div className="relative mx-auto mt-1 flex h-24 w-24 items-center justify-center">
        <span className="pointer-events-none absolute left-[-6px] top-1/2 -translate-y-1/2 -rotate-90 whitespace-nowrap text-[9px] font-semibold uppercase tracking-[0.2em] text-text-dim/40">
          {label}
        </span>
        <div
          className="h-16 w-16 shrink-0 overflow-hidden rounded-lg"
          style={{ transform: "rotate(45deg)", border: `2px solid ${accent}` }}
        >
          {thumb && (
            <Image
              src={thumb}
              alt={label}
              width={64}
              height={64}
              unoptimized
              className="h-full w-full scale-150 object-cover"
              style={{ transform: "rotate(-45deg)" }}
            />
          )}
        </div>
      </div>

      <div className="mt-2 text-center">
        <p className="font-data text-xs text-text-dim tabular">Lv.{candidate.level}</p>
        <p className="font-data text-2xl font-bold text-text tabular">{candidate.powerScore.toLocaleString("es")}</p>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-x-2 gap-y-2 border-t border-line px-3 py-3 text-center">
        {STAT_KEYS.map(({ key, label: statLabel }) => (
          <div key={key}>
            <p className="text-[10px] text-text-dim">{statLabel}</p>
            <p className="font-data text-xs font-semibold text-text tabular">{candidate.stats[key].toLocaleString("es")}</p>
          </div>
        ))}
      </div>

      <div className="mt-auto border-t border-line px-3 py-3 text-center">
        <p className="text-[10px] text-text-dim">Precio</p>
        <p className="font-data text-xl font-bold text-legendary tabular">${priceUsd.toFixed(2)}</p>
      </div>
    </div>
  );
}
