// Iconos de nav/estadisticas de todo el dashboard (dic 2026, pedido explicito del dueño:
// "revisa bien los iconos del sidebar no me convencen mejor sacar los iconos de alguna
// libreria en vez de fabricarlos", despues confirmo pasar TAMBIEN los que quedaban fuera
// del sidebar -- filtros y tarjetas del resumen) -- reemplaza la 2da generacion de glifos
// dibujados a mano (nov 2026, "este dashboard esta feisimo... los iconos") por
// lucide-react, una libreria de iconos de trazo real en vez de SVGs caseros. Se mantienen
// los mismos nombres de export (DashboardIcon/PvpIcon/etc) para no tener que tocar ningun
// call site (DashboardShell.tsx, RichCategorySearch.tsx, paginas de buscar/*,
// dashboard/page.tsx, RangeSlider.tsx).
import {
  Bell,
  ChevronsUp,
  Coins,
  Gem,
  Hammer,
  LayoutDashboard,
  type LucideIcon,
  PackageOpen,
  Pickaxe,
  ScanSearch,
  Shield,
  Sprout,
  Star,
  Swords,
  Tag,
  TrendingUp,
} from "lucide-react";

type IconProps = { className?: string };

// strokeWidth mas fino que el default de lucide (2) -- se acerca al trazo 1.5-1.6 que ya
// usaban los glifos caseros y el resto de los iconos del sitio (MarketingIcons.tsx), para
// que no se vean mas "gruesos"/pesados que el resto de la UI.
function navIcon(Icon: LucideIcon) {
  return function NavIcon({ className }: IconProps) {
    return <Icon className={`text-accent ${className ?? ""}`} strokeWidth={1.75} />;
  };
}

export const DashboardIcon = navIcon(LayoutDashboard);
// Materiales de Fabricacion: ingredientes crudos de crafteo (Acero, Platino, piedras,
// gemas, materiales de dragon) -- un martillo es el glifo mas reconocible para "crafteo".
export const FabricationNavIcon = navIcon(Hammer);
// Materiales de Crecimiento: progresion/mejora de equipo.
export const GrowthNavIcon = navIcon(Sprout);
export const EquipmentNavIcon = navIcon(Shield);
// Piedras Magicas: distinta de Equipamiento (escudo) y sin confundirse con ninguna otra.
export const MagicStonesNavIcon = navIcon(Gem);
// Invocaciones y Otros: tickets/cajas de invocacion.
export const SundryNavIcon = navIcon(PackageOpen);
// Recursos: stock acumulado (Cobre, Energia, Darksteel, Speed-ups, Dragon Jade, Ancient
// Coins, Dragonsteel).
export const ResourcesNavIcon = navIcon(Coins);
export const PvpIcon = navIcon(Swords);
// Mineros: categoria sobre el STOCK de materiales de mineria, no sobre la accion de picar
// -- igual se eligio el pico clasico porque es el glifo mas universalmente asociado a
// "minero" y no choca con ningun otro icono del sidebar.
export const MinersIcon = navIcon(Pickaxe);
export const AnalyzeIcon = navIcon(ScanSearch);
export const FavoritesIcon = navIcon(Star);
export const AlertsIcon = navIcon(Bell);

// Nivel: doble chevron ascendente -- glifo clasico de "subir de rango". Usado en el
// slider de rango de nivel (ver RangeSlider.tsx / RichCategorySearch.tsx).
export const LevelRankIcon = navIcon(ChevronsUp);
// Etiqueta de precio -- "Precio mas bajo" en el resumen del dashboard.
export const PriceTagIcon = navIcon(Tag);
// Tendencia -- "Precio promedio" en el resumen del dashboard.
export const TrendIcon = navIcon(TrendingUp);
