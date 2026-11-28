"use client";

// Reemplaza los CompactField de tipeo (precio, nivel, poder, slots) por sliders reales --
// pedido explicito del dueño (nov 2026): "no tenga que estar escribiendo exactamente...
// que pueda deslizar". 4ta vuelta de diseno (nov 2026: referencia visual exacta que mando
// el dueño -- "algo asi es lo que necesito": manijas grandes color claro, una barra gruesa
// uniendolas, y debajo un recuadro editable con el numero exacto para cada extremo, en vez
// de solo texto de valor arriba). Vueltas anteriores descartadas: medallon+placa+triangulo
// (demasiado espacio), y la version plana solo-texto-arriba de la 3ra vuelta (parecia
// generica/SaaS). Esta vuelta reincorpora la escritura manual -- pero como COMPLEMENTO del
// slider (click en el recuadro y escribis el numero exacto), no como reemplazo: el pedido
// original de "poder deslizar" se mantiene intacto, el recuadro es para cuando SI haces
// falta un numero exacto.
function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

// Un <input type=range> nativo NUNCA mapea el valor a un 0%-100% lineal del ancho del
// track -- el CENTRO de la manija queda clampeado entre [radio, ancho-radio], nunca pisa
// el borde (si pisara el borde, la mitad de la manija quedaria afuera del track). El div
// de "relleno" de color de abajo SI se posicionaba con un simple pct% lineal -- con la
// manija chica de antes (11px) el desfasaje era de 1-2px, invisible, pero al agrandar la
// manija a 14px (pedido del dueño, nov 2026) se volvio un sliver de rojo asomando al lado
// de la bolita blanca en los extremos ("LOS DE UNA BOLITA SE VEN PERFECTOS EL PROBLEMA
// ESTA EN LOS QUE TIENEN 2" -- los de una sola manija SI quedan bien alineados porque ahi
// el color se pinta con el gradient nativo DEL PROPIO input, no con un div aparte). Este
// helper replica la formula real del navegador (calc() mezclando % y px, no requiere saber
// el ancho en pixeles del track) para que el relleno quede exactamente donde cae el centro
// real de la manija.
const DUAL_THUMB_PX = 14; // debe matchear .range-thumb-only--lg en app/globals.css
function thumbCenterPct(pct: number): string {
  return `calc((100% - ${DUAL_THUMB_PX}px) * ${pct / 100} + ${DUAL_THUMB_PX / 2}px)`;
}

// Recuadro numerico editable debajo del slider -- muestra el valor CRUDO (sin el prefijo/
// sufijo de format(), ej. "66" no "Lv.66"): el icono+label de arriba ya dice que es, y un
// prefijo dentro de un input de edicion es mas confuso que util.
function ValueBox({
  value,
  min,
  max,
  onChange,
  ariaLabel,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  ariaLabel: string;
}) {
  return (
    <input
      type="number"
      inputMode="numeric"
      aria-label={ariaLabel}
      value={value}
      min={min}
      max={max}
      onChange={(e) => {
        const n = Number(e.target.value);
        if (!Number.isNaN(n)) onChange(clamp(n, min, max));
      }}
      className="w-full min-w-0 rounded-lg border border-line bg-bg px-2 py-1.5 text-center font-data text-sm font-semibold text-text tabular outline-none transition focus:border-accent [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
    />
  );
}

// DualRangeSlider: un filtro min/max (precio, nivel) como UN solo control con dos
// manijas, en vez de dos CompactField separados ("Precio minimo" / "Precio maximo").
export function DualRangeSlider({
  icon,
  label,
  min,
  max,
  step,
  valueMin,
  valueMax,
  onChangeMin,
  onChangeMax,
  format,
  openEnded,
}: {
  // Icono chico opcional antes del label -- ayuda a distinguir las filas de un vistazo
  // sin agregar un marco/medallon que ocupe espacio.
  icon?: React.ReactNode;
  label: string;
  min: number;
  max: number;
  step: number;
  valueMin: number;
  valueMax: number;
  onChangeMin: (v: number) => void;
  onChangeMax: (v: number) => void;
  format: (v: number) => string;
  openEnded?: boolean;
}) {
  const safeMin = clamp(valueMin, min, max);
  const safeMax = clamp(valueMax, min, max);
  const pctMin = ((safeMin - min) / (max - min)) * 100;
  const pctMax = ((safeMax - min) / (max - min)) * 100;

  return (
    <div className="flex min-w-0 flex-col gap-2.5">
      <span className="flex min-w-0 items-center gap-1.5 truncate text-xs text-text-dim">
        <span className="shrink-0 text-accent">{icon}</span>
        {label}
      </span>
      <div className="relative flex h-6 items-center px-2.5">
        <div className="relative h-1.5 w-full rounded-full bg-line">
          <div
            className="absolute h-1.5 rounded-full bg-accent shadow-[0_0_6px_var(--glow-accent)]"
            style={{ left: thumbCenterPct(pctMin), right: thumbCenterPct(100 - pctMax) }}
          />
        </div>
        <input
          type="range"
          aria-label={`${label} (min)`}
          aria-valuetext={format(safeMin)}
          min={min}
          max={max}
          step={step}
          value={safeMin}
          onChange={(e) => onChangeMin(Math.min(Number(e.target.value), safeMax))}
          className="range-thumb-only range-thumb-only--lg absolute inset-x-2.5 h-6 w-[calc(100%-1.25rem)]"
        />
        <input
          type="range"
          aria-label={`${label} (max)`}
          aria-valuetext={format(safeMax)}
          min={min}
          max={max}
          step={step}
          value={safeMax}
          onChange={(e) => onChangeMax(Math.max(Number(e.target.value), safeMin))}
          className="range-thumb-only range-thumb-only--lg absolute inset-x-2.5 h-6 w-[calc(100%-1.25rem)]"
        />
      </div>
      <div className="flex items-center gap-2">
        <ValueBox value={safeMin} min={min} max={max} onChange={onChangeMin} ariaLabel={`${label} (min)`} />
        <span className="shrink-0 text-xs text-text-dim">–</span>
        <ValueBox value={safeMax} min={min} max={max} onChange={onChangeMax} ariaLabel={`${label} (max)`} />
        {openEnded && safeMax >= max && <span className="shrink-0 font-data text-sm font-semibold text-accent">+</span>}
      </div>
    </div>
  );
}

// SingleRangeSlider: un filtro de "minimo de X" (poder, slots, recurso) -- una sola
// manija, track clickeable en toda su longitud.
export function SingleRangeSlider({
  icon,
  label,
  min,
  max,
  step,
  value,
  onChange,
  format,
  openEnded,
}: {
  icon?: React.ReactNode;
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (v: number) => void;
  format: (v: number) => string;
  openEnded?: boolean;
}) {
  const safeValue = clamp(value, min, max);
  const pct = ((safeValue - min) / (max - min)) * 100;

  return (
    <div className="flex min-w-0 flex-col gap-2.5">
      <span className="flex min-w-0 items-center gap-1.5 truncate text-xs text-text-dim">
        <span className="shrink-0 text-accent">{icon}</span>
        {label}
      </span>
      <div className="flex h-6 items-center">
        <input
          type="range"
          aria-label={label}
          aria-valuetext={format(safeValue)}
          min={min}
          max={max}
          step={step}
          value={safeValue}
          onChange={(e) => onChange(Number(e.target.value))}
          style={{ background: `linear-gradient(to right, var(--accent) ${pct}%, var(--line) ${pct}%)` }}
          className="range-filled range-filled--lg range-filled--glow w-full"
        />
      </div>
      <div className="flex items-center gap-2">
        <ValueBox value={safeValue} min={min} max={max} onChange={onChange} ariaLabel={label} />
        {openEnded && safeValue >= max && <span className="shrink-0 font-data text-sm font-semibold text-accent">+</span>}
      </div>
    </div>
  );
}
