// Iconos de nav propios (nov 2026, pedido explicito del dueño: "este dashboard esta
// feisimo... los iconos"). Antes este archivo reusaba los "sellos" de MarketingIcons.tsx
// (marco hexagonal + glifo fino, pensados para la tarjeta de 36-40px de la landing) --
// a 18px (h-4.5 w-4.5) el marco y el glifo se compriman en una mancha irreconocible, que
// es exactamente lo que se ve en el reporte. Estos son glifos simples sin marco, mismo
// trazo que ya usaban bien AnalyzeIcon/DashboardIcon/AlertsIcon, pensados para leerse
// nitidos a tamaño de nav. No se tocan los nombres de export ya usados (PvpIcon/etc,
// "BossIcon" incluido pese a que la categoria se llama Tickets) para no romper los call
// sites en DashboardShell.tsx. Los sellos de MarketingIcons.tsx NO se tocan, siguen siendo
// correctos para la landing.
type IconProps = { className?: string };

// Materiales de Fabricacion: yunque -- ingredientes crudos de crafteo (Acero, Platino,
// piedras, gemas, materiales de dragon).
export function FabricationNavIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={`text-accent ${className ?? ""}`}>
      <path d="M3 11.5h11.5l2.5-2-1-1.3H9l-1.5 1.3H3v2z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M7 11.5V15M12 11.5V15M5.5 15h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M9.5 6.5V4M7.5 5l1.3-1.8M11.5 5l-1.3-1.8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

// Materiales de Crecimiento: brote con flecha ascendente -- progresion/mejora de equipo.
export function GrowthNavIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={`text-accent ${className ?? ""}`}>
      <path d="M10 17V8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M10 8c0-3 2-5 5-5 .3 3-1.7 5.3-5 5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M10 11.5c0-2.3-1.5-4-3.8-4-.3 2.3 1.3 4.3 3.8 4z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M6 17h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

// Recursos: pila de monedas -- busqueda de cuenta por cantidad de un recurso (Cobre,
// Energia, Darksteel, Speed-ups, Dragon Jade, Ancient Coins, Dragonsteel), antes
// colapsada en "+ Mas filtros" de cada pagina de items, ahora su propia seccion.
export function ResourcesNavIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={`text-accent ${className ?? ""}`}>
      <ellipse cx="10" cy="14.5" rx="6.5" ry="2.3" stroke="currentColor" strokeWidth="1.5" />
      <path d="M3.5 14.5V11M16.5 14.5V11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <ellipse cx="10" cy="11" rx="6.5" ry="2.3" stroke="currentColor" strokeWidth="1.5" />
      <path d="M3.5 11V7.5M16.5 11V7.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <ellipse cx="10" cy="7.5" rx="6.5" ry="2.3" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

// Nivel: doble chevron ascendente -- glifo clasico de "subir de rango". Usado en el
// slider de rango de nivel (ver RangeSlider.tsx / RichCategorySearch.tsx).
export function LevelRankIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={`text-accent ${className ?? ""}`}>
      <path d="M4 12.3l6-5 6 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 16.8l6-5 6 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// PvP: espadas cruzadas, trazo grueso para que no se cierre en una X generica a tamaño chico.
export function PvpIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={`text-accent ${className ?? ""}`}>
      <path d="M3.3 3.3l5.1 5.1M3.3 3.3l1 3.4-3.4-1 2.4-2.4z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M16.7 3.3l-5.1 5.1M16.7 3.3l-1 3.4 3.4-1-2.4-2.4z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M8.4 8.6l-6 6 2 2 6-6M11.6 8.6l6 6-2 2-6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Mineros: trozo de mineral en bruto (mismo motivo que el icono de "Mineros" de la
// landing en MarketingIcons.tsx, simplificado a dos trazos para leerse nitido a 14px) --
// la categoria es sobre el STOCK acumulado (Platinum/Steel/Old Silver), no sobre picar,
// asi que una piedra facetada dice mas que una piqueta. Antes era un pico/mango que a
// este tamaño se leia como una tilde o un check.
export function MinersIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={`text-accent ${className ?? ""}`}>
      <path d="M6.3 4.8l4.8-1.6 4.5 2.3-.7 5.6-4 2.4-4.8-1.5-1.6-4.8z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M8.3 5.9l2.8 2 3.2-2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Legendarios: gema facetada -- distinta de la estrella de Favoritos para no confundirse.
export function LegendaryIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={`text-accent ${className ?? ""}`}>
      <path
        d="M5.5 3.5h9l3 4.3-7 8.7-7-8.7 2-4.3z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M2.5 7.8h15M7.2 3.5l2.8 4.3-2.8 8.7M12.8 3.5l-2.8 4.3 2.8 8.7" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function BossIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={`text-accent ${className ?? ""}`}>
      <path d="M10 2.5l1.7 3.5 3.8.6-2.8 2.7.7 3.8L10 11.2l-3.4 1.9.7-3.8-2.8-2.7 3.8-.6L10 2.5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M6 15h8M7 17.3h6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

// Favoritos: estrella de 5 puntas limpia, sin marco.
export function FavoritesIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={`text-accent ${className ?? ""}`}>
      <path
        d="M10 2.8l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7L10 2.8z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function AnalyzeIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={`text-accent ${className ?? ""}`}>
      <circle cx="8.5" cy="8.5" r="5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M12.3 12.3L16.5 16.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

// Etiqueta de precio -- "Precio mas bajo" en el resumen del dashboard. Reemplaza el badge
// PNG glossy rojo generado con IA (nov 2026, pedido explicito del dueño: "los iconos del
// resumen cambialos tambien al estilo actual") por un glifo plano, mismo lenguaje que el
// resto de los iconos de esta pagina.
export function PriceTagIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={`text-accent ${className ?? ""}`}>
      <path d="M2.8 9.3V4.3a1.5 1.5 0 011.5-1.5h5l7.9 7.9a1.5 1.5 0 010 2.1l-4.9 4.9a1.5 1.5 0 01-2.1 0l-7.9-7.9a1.5 1.5 0 01-.5-1.1z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="7.3" cy="7.3" r="1.3" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

// Tendencia -- "Precio promedio" en el resumen del dashboard. Mismo motivo "barras +
// flecha ascendente" que el resto del sitio usa para progreso/crecimiento.
export function TrendIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={`text-accent ${className ?? ""}`}>
      <path d="M2.5 13.5l4.3-4.3 3 3 5.2-5.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M11.3 6.5h3.7v3.7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function DashboardIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={`text-accent ${className ?? ""}`}>
      <rect x="2.5" y="2.5" width="6.5" height="6.5" rx="1.4" stroke="currentColor" strokeWidth="1.5" />
      <rect x="11" y="2.5" width="6.5" height="6.5" rx="1.4" stroke="currentColor" strokeWidth="1.5" />
      <rect x="2.5" y="11" width="6.5" height="6.5" rx="1.4" stroke="currentColor" strokeWidth="1.5" />
      <rect x="11" y="11" width="6.5" height="6.5" rx="1.4" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function EquipmentNavIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={`text-accent ${className ?? ""}`}>
      <path d="M10 2l6 2.3v4.9c0 4-2.5 7.3-6 8.8-3.5-1.5-6-4.8-6-8.8V4.3L10 2z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

// Piedras Magicas: orbe redondo con un brillo interno -- antes era un diamante facetado
// casi identico al de Legendarios (los dos se confundian en la barra lateral). Una piedra
// de combate es redonda y lisa, no tallada; se distingue de la gema angulosa de
// Legendarios a proposito.
export function MagicStonesNavIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={`text-accent ${className ?? ""}`}>
      <circle cx="10" cy="10" r="6.8" stroke="currentColor" strokeWidth="1.5" />
      <path d="M7.4 7.7c.5-1 1.4-1.6 2.3-1.7" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function SundryNavIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={`text-accent ${className ?? ""}`}>
      <rect x="3" y="4" width="14" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M6.5 8h7M6.5 11.5h5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function AlertsIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={`text-accent ${className ?? ""}`}>
      <path
        d="M10 3c-2.2 0-3.9 1.8-3.9 4.1v2.7c0 .7-.3 1.3-.7 1.9l-1 1.2c-.5.6-.1 1.6.8 1.6h9.6c.9 0 1.3-1 .8-1.6l-1-1.2c-.4-.6-.7-1.2-.7-1.9V7.1C13.9 4.8 12.2 3 10 3z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M8 16.3a2 2 0 004 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
