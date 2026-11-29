// Iconos de recurso de cuenta (Copper/Energy/Darksteel/Speed-ups/Dragon Jade/Ancient
// Coins/Dragonsteel) -- pedido explicito del dueño (nov 2026: "los recursos dividelos
// con sus respectivos iconos para que se puedan seleccionar individualmente o
// conjuntamente"). No son items de inventario con icono real de xdraco (son monedas/
// contadores de cuenta, ver RESOURCE_OPTIONS en lib/presets.ts), asi que son glifos
// dibujados a mano, mismo lenguaje plano que CategoryIcons.tsx/MarketingIcons.tsx. Sin
// className de color fijo (a diferencia de esos dos archivos) porque viven DENTRO de
// RarityTile, que ya decide el color segun seleccionado/no seleccionado.
type IconProps = { className?: string };

export function CopperIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="10" cy="10" r="4" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
}

export function EnergyIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M11 2.5L4.5 11.5h4.3L8.3 17.5l7-9.8H10.8L11 2.5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

// Lingote (barra solida) -- distingue de Dragonsteel por las marcas de garra de abajo.
export function DarksteelIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M3.5 12.5l1.3-5h10.4l1.3 5-1.3 5H4.8l-1.3-5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

export function SpeedupsIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M7.5 2.5h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="10" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 7.3V11l3 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Jade colgante (forma de gota con un ojal arriba) -- distinto del orbe de Piedras
// Magicas y del diamante de Legendarios (ver CategoryIcons.tsx).
export function DragonJadeIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <circle cx="10" cy="4.3" r="1.3" stroke="currentColor" strokeWidth="1.3" />
      <path d="M10 6.3c3 3 4.7 5.7 4.7 8a4.7 4.7 0 11-9.4 0c0-2.3 1.7-5 4.7-8z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

// Moneda antigua china (circulo + agujero cuadrado al medio) -- motivo clasico de
// "ancient coin" en un MMORPG de fantasia asiatica, distinto de la moneda lisa de Copper.
export function AncientCoinsIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5" />
      <rect x="7.8" y="7.8" width="4.4" height="4.4" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

// Mismo lingote que Darksteel + 3 marcas de garra de dragon en diagonal -- misma
// silueta base, se distinguen por el detalle, igual que el juego distingue ambos
// materiales por rareza mas que por forma.
export function DragonsteelIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M3.5 12.5l1.3-5h10.4l1.3 5-1.3 5H4.8l-1.3-5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M6.5 6.3L8.8 13M9.3 6.3l2.3 6.7M12.1 6.3l2.3 6.7" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}

export const RESOURCE_ICON: Record<string, React.ComponentType<IconProps>> = {
  copper: CopperIcon,
  energy: EnergyIcon,
  darksteel: DarksteelIcon,
  speedups: SpeedupsIcon,
  dragonjade: DragonJadeIcon,
  acientcoins: AncientCoinsIcon,
  dragonsteel: DragonsteelIcon,
};
