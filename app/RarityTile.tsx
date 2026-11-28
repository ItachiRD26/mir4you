"use client";

import { useState } from "react";
import { RARITY_STYLES } from "@/app/shared";
import { QuantityPicker } from "@/app/QuantityPicker";

// Tile clickeable del picker de objetos: un objeto real + una rareza real es un tile,
// no una fila de texto -- clickearlo lo agrega/saca del filtro, y si esta seleccionado
// aparece el campo de cantidad minima pegado abajo. Si hay imageUrl (icono real sacado
// de xdraco, campo itemPath de la API) se muestra ese; si falla la carga o no hay, cae
// al icono generico (CategoryTypeIcon). El color de borde siempre es la rareza real.
// Archivo aparte de shared.tsx (y no exportado desde ahi) porque usa useState -- shared.tsx
// lo importa dashboard/page.tsx, que es un Server Component, y Next no deja que un modulo
// con un hook de React entre en ese grafo aunque el hook este en un export que no se usa ahi.
export function RarityTile({
  icon,
  imageUrl,
  label,
  grade,
  selected,
  onToggle,
  quantity,
  onQuantityChange,
  quantityLabel,
  hideCaption,
  showCaptionAlways,
  tierOptions,
  selectedTier,
  onTierChange,
  tierAnyLabel,
  tierTooltip,
}: {
  icon: React.ReactNode;
  imageUrl?: string;
  label: string;
  grade?: string;
  selected: boolean;
  onToggle: () => void;
  quantity?: number;
  onQuantityChange?: (value: number) => void;
  quantityLabel: string;
  // Para la tabla-matriz de Inventario (fila = item, columna = rareza): el grado ya es
  // el encabezado de columna, asi que repetirlo como caption en cada celda es ruido.
  hideCaption?: boolean;
  // Para la grilla de iconos por item (un tile = un item, sin grado todavia resuelto):
  // el caption tiene que mostrarse SIEMPRE, incluso si no hay grade (grade solo se usa
  // aca para teñir el borde con el mejor grado disponible como pista de valor).
  showCaptionAlways?: boolean;
  // Selector de Tier pegado al tile de rareza (solo equipamiento) -- pedido explicito del
  // dueño, nov 2026: antes vivia solo en la tira de "Seleccionados" al fondo de la pagina
  // ("la veo abajo del todo y no puede ser"), ahora queda al alcance apenas se elige la
  // rareza, mismo patron que el stepper de cantidad de arriba.
  tierOptions?: { code: string; label: string }[];
  selectedTier?: string;
  onTierChange?: (tier: string) => void;
  tierAnyLabel?: string;
  tierTooltip?: string;
}) {
  const style = grade ? RARITY_STYLES[grade] : undefined;
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = !!imageUrl && !imgFailed;
  return (
    // 64px -> 80px (nov 2026, pedido explicito del dueño: "se sobrepasan las letras...
    // pone eso bonito, en general la casilla de todos los materiales") -- nombres largos
    // (Esencia de Dragon Negra/Blanca, Lingote del Caos, etc) quedaban cortados muy pronto
    // en 64px, a veces a mitad de la palabra que distingue dos items parecidos entre si.
    <div className="flex w-20 shrink-0 flex-col items-center gap-1">
      <button
        type="button"
        onClick={onToggle}
        title={label}
        className={`relative flex h-20 w-20 items-center justify-center rounded-lg border-2 p-1.5 transition ${
          style?.border ?? "border-line"
        } ${selected ? (style?.bg ?? "bg-accent") : "bg-bg hover:bg-surface-hover"}`}
      >
        {showImage ? (
          // eslint-disable-next-line @next/next/no-img-element -- CDN externo de xdraco, no queremos que el optimizador de Next lo proxee
          <img
            src={imageUrl}
            alt=""
            draggable={false}
            onError={() => setImgFailed(true)}
            className="h-11 w-11 object-contain"
          />
        ) : (
          <span className={selected ? "text-bg" : (style?.text ?? "text-text-dim")}>{icon}</span>
        )}
        {selected && (
          <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-bg bg-accent">
            <svg width="8" height="8" viewBox="0 0 10 10" fill="none">
              <path d="M1.5 5l2.5 2.5L8.5 2.5" stroke="var(--accent-ink)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        )}
      </button>
      {/* Los tiles de grado fijo (grade undefined, un solo tile por preset) no repiten
          el caption -- el nombre del preset ya esta arriba, en el encabezado de
          renderPresetTiles, y repetirlo aca abajo en 64px terminaba cortado feo a mitad
          de palabra (ej. "Lingote del Caos (Ingot..."). El texto completo sigue
          disponible en el title del boton de arriba. */}
      {!hideCaption && (grade !== undefined || showCaptionAlways) && (
        <span className={`line-clamp-2 text-center text-[11px] leading-tight ${selected ? "font-medium text-text" : "text-text-dim"}`}>
          {label}
        </span>
      )}
      {selected && onQuantityChange && (
        <div
          title={quantityLabel}
          className="flex w-20 items-center justify-center rounded-md border border-accent bg-accent-soft px-1.5 py-1"
          onClick={(e) => e.stopPropagation()}
        >
          <QuantityPicker value={quantity ?? 0} onChange={onQuantityChange} size="compact" />
        </div>
      )}
      {selected && tierOptions && onTierChange && (
        <select
          value={selectedTier ?? ""}
          onChange={(e) => onTierChange(e.target.value)}
          onClick={(e) => e.stopPropagation()}
          title={tierTooltip}
          className="w-20 rounded-md border border-line bg-surface px-0.5 py-0.5 text-center text-[10px] text-text outline-none focus:border-accent"
        >
          <option value="">{tierAnyLabel}</option>
          {tierOptions.map((opt) => (
            <option key={opt.code} value={opt.code}>
              {opt.label}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}
