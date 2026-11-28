"use client";

// Reemplaza el <input type="number"> de "cantidad minima" (tanto en el tile del picker
// como en la tarjeta de "Seleccionados") -- pedido explicito del dueño (nov 2026): clickear
// un tile y que te ponga a escribir "quita mucho la experiencia de usuario". En vez de
// tipear un numero exacto, se desliza entre valores "redondos" tipicos de cantidad de
// materiales (1 a 100,000), con botones +/- como alternativa de un solo click.
const QUANTITY_STEPS = [
  1, 5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000,
] as const;

export function formatQuantity(n: number): string {
  if (n >= 1000) {
    const v = n / 1000;
    return `${Number.isInteger(v) ? v : v.toFixed(1)}k`;
  }
  return String(n);
}

function nearestStepIndex(value: number): number {
  let bestIdx = 0;
  let bestDiff = Infinity;
  QUANTITY_STEPS.forEach((v, i) => {
    const diff = Math.abs(v - value);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIdx = i;
    }
  });
  return bestIdx;
}

export function QuantityPicker({
  value,
  onChange,
  size = "compact",
}: {
  value: number;
  onChange: (v: number) => void;
  size?: "compact" | "wide";
}) {
  const index = nearestStepIndex(value);

  function goTo(nextIndex: number) {
    onChange(QUANTITY_STEPS[Math.min(QUANTITY_STEPS.length - 1, Math.max(0, nextIndex))]);
  }

  return (
    <div className={`flex flex-col items-center gap-1 ${size === "compact" ? "w-16" : "w-full"}`}>
      <span className="font-data text-[11px] font-semibold text-accent tabular">{formatQuantity(QUANTITY_STEPS[index])}</span>
      <div className="flex w-full items-center gap-1">
        <button
          type="button"
          aria-label="-"
          onClick={() => goTo(index - 1)}
          disabled={index === 0}
          className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-accent/50 text-[10px] leading-none text-accent transition hover:bg-accent hover:text-accent-ink disabled:cursor-not-allowed disabled:opacity-30"
        >
          −
        </button>
        <input
          type="range"
          aria-label="Cantidad minima"
          min={0}
          max={QUANTITY_STEPS.length - 1}
          step={1}
          value={index}
          onChange={(e) => goTo(Number(e.target.value))}
          style={{ background: `linear-gradient(to right, var(--accent) ${(index / (QUANTITY_STEPS.length - 1)) * 100}%, var(--line) ${(index / (QUANTITY_STEPS.length - 1)) * 100}%)` }}
          className="range-filled range-filled--sm w-full min-w-0"
        />
        <button
          type="button"
          aria-label="+"
          onClick={() => goTo(index + 1)}
          disabled={index === QUANTITY_STEPS.length - 1}
          className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-accent/50 text-[10px] leading-none text-accent transition hover:bg-accent hover:text-accent-ink disabled:cursor-not-allowed disabled:opacity-30"
        >
          +
        </button>
      </div>
    </div>
  );
}
