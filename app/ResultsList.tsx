"use client";

import { useState } from "react";
import { CloseIcon } from "@/app/shared";

// Lista de resultados con tope de 8 tarjetas inline + boton "Ver mas" que abre un modal
// con TODOS los matches en formato compacto (fila resumida, no el detalle completo) --
// pedido del dueño (nov 2026): las busquedas con muchos matches obligaban a scrollear de
// mas para ver todo. Generico sobre T para reusarse en las 5 pantallas de busqueda (cada
// una con su propio tipo de Match) sin duplicar el modal 4+ veces.
export default function ResultsList<T>({
  items,
  getKey,
  renderCard,
  renderCompactRow,
  containerClassName = "flex flex-col gap-3",
  initialCount = 8,
  viewMoreLabel,
  modalTitle,
  closeLabel,
}: {
  items: T[];
  getKey: (item: T) => string;
  renderCard: (item: T) => React.ReactNode;
  renderCompactRow: (item: T) => React.ReactNode;
  containerClassName?: string;
  initialCount?: number;
  viewMoreLabel: string;
  modalTitle: string;
  closeLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const visible = items.slice(0, initialCount);
  const hasMore = items.length > initialCount;

  return (
    <>
      <div className={containerClassName}>
        {visible.map((item) => (
          <div key={getKey(item)}>{renderCard(item)}</div>
        ))}
      </div>

      {hasMore && (
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="rounded-full border border-line px-4 py-2 text-sm text-text-dim transition hover:border-accent hover:text-accent"
          >
            {viewMoreLabel}
          </button>
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <div className="relative z-10 flex max-h-[85vh] w-full max-w-xl flex-col rounded-2xl border border-line bg-surface">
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
            <div className="flex flex-col gap-0.5 overflow-y-auto p-2">
              {items.map((item) => (
                <div key={getKey(item)}>{renderCompactRow(item)}</div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
