// Iconos de categoria para la landing (seccion "formas de buscar") -- el marco de sello
// (SealFrame, cuadrado con las 4 esquinas cortadas, como una ficha de jade tallada) es un
// elemento de identidad visual deliberado del rediseño completo de nov 2026 y se mantiene
// igual. El glifo ADENTRO de cada sello ahora es un icono real de lucide-react en vez de
// un trazo dibujado a mano (dic 2026, mismo pedido que destapo los iconos del sidebar:
// "revisa bien... mejor sacar los iconos de alguna libreria en vez de fabricarlos" --
// extendido por el dueño a toda la landing). SOLO para landing -- CategoryIcons.tsx (nav
// del dashboard) es un sistema aparte.
//
// No confundir con los iconos funcionales de app/shared.tsx (LockIcon, CloseIcon, etc).
import { Boxes, Coins, Gem, Hammer, type LucideIcon, PackageOpen, Pickaxe, Shield, Sparkles, Sprout, Star, Swords } from "lucide-react";

type IconProps = { className?: string };

const STROKE = 1.6;

// El marco de "sello" comun a todos: cuadrado con las cuatro esquinas cortadas a 45
// grados, como una ficha de jade tallada -- unifica la familia sin depender de rx redondos
// (que ya usa medio sitio) ni de un circulo (muy generico).
function SealFrame({ children }: { children: React.ReactNode }) {
  return (
    <>
      <path
        d="M9 2h14l7 7v14l-7 7H9l-7-7V9l7-7z"
        stroke="currentColor"
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />
      {children}
    </>
  );
}

// El glifo de lucide se renderiza como un <svg> anidado, posicionado a mano dentro del
// viewBox 32x32 del sello (centrado, con margen para que no toque el marco cortado).
function SealGlyph({ Icon }: { Icon: LucideIcon }) {
  return <Icon x={9} y={9} width={14} height={14} stroke="currentColor" strokeWidth={1.8} fill="none" />;
}

function sealIcon(Icon: LucideIcon) {
  return function Seal({ className }: IconProps) {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className}>
        <SealFrame>
          <SealGlyph Icon={Icon} />
        </SealFrame>
      </svg>
    );
  };
}

// Inventario: materiales/equipamiento/piedras magicas/invocaciones/recursos, todos
// bundleados en una sola tarjeta -- cajas apiladas representa mejor "multiples categorias
// de items" que un unico glifo de un objeto puntual.
export const GeneralSealIcon = sealIcon(Boxes);
export const PvpSealIcon = sealIcon(Swords);
// Mineros: igual que en el sidebar del dashboard (CategoryIcons.tsx), mismo glifo para que
// la categoria se reconozca igual en todo el sitio.
export const MinersSealIcon = sealIcon(Pickaxe);
// Fabricacion Legendaria: brillo/destello en vez de una gema -- se mantiene distinto del
// icono de Piedras Magicas del sidebar (que usa Gem), para que no se confundan dos
// categorias distintas si el usuario ya conoce el dashboard.
export const LegendarySealIcon = sealIcon(Sparkles);
export const FavoritesSealIcon = sealIcon(Star);
// Mismos glifos que el sidebar del dashboard (CategoryIcons.tsx) para cada categoria --
// agregados dic 2026 al pasar la seccion de "formas de buscar" de 5 tarjetas curadas a las
// 9 categorias reales (antes el titulo decia "Nine ways to search" pero solo se mostraban
// 5, dejando ademas un hueco visual en la grilla de 3 columnas).
export const EquipmentSealIcon = sealIcon(Shield);
export const InvocationsSealIcon = sealIcon(PackageOpen);
export const GrowthMaterialsSealIcon = sealIcon(Sprout);
export const FabricationMaterialsSealIcon = sealIcon(Hammer);
export const MagicStonesSealIcon = sealIcon(Gem);
export const ResourcesSealIcon = sealIcon(Coins);
