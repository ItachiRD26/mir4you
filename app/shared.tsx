import { RotateCcw } from "lucide-react";
import Image from "next/image";
import { GRADE_OPTIONS, TIER_OPTIONS } from "@/lib/presets";

// Avatar de PERFIL (el usuario logueado, header/Cuenta) -- distinto de AccountAvatar mas
// abajo, que es el retrato de una cuenta de MIR4 listada en xdraco. Reemplaza el selector
// de avatares con gradientes fijos (pedido explicito del dueño, 1 dic 2026: "quita esa
// madre solo pon las iniciales del nombre y un color random a cada perfil") -- el color no
// se re-sortea en cada carga, sale de un hash determinista del email (estable, unico por
// cuenta) para que cada persona vea siempre el mismo color.
const PROFILE_AVATAR_COLORS = ["#e5202e", "#2563eb", "#16a34a", "#b45309", "#7c3aed", "#db2777", "#0891b2", "#ca8a04"];

function hashSeed(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return hash;
}

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

export function UserAvatar({ name, seed, size = 32 }: { name: string; seed: string; size?: number }) {
  const colorSeed = seed || name || "?";
  const color = PROFILE_AVATAR_COLORS[hashSeed(colorSeed) % PROFILE_AVATAR_COLORS.length];
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-full font-display font-semibold text-white"
      style={{ width: size, height: size, backgroundColor: color, fontSize: Math.round(size * 0.4) }}
    >
      {initialsOf(name || seed)}
    </span>
  );
}

export const RESOURCE_LABELS: Record<string, string> = {
  copper: "Copper",
  energy: "Energy",
  darksteel: "Darksteel",
  speedups: "Speed-ups",
  dragonjade: "Dragon Jade",
  acientcoins: "Ancient Coins",
  dragonsteel: "Dragonsteel",
};

export const CLASS_LABELS: Record<number, string> = {
  0: "Todas",
  1: "Warrior",
  2: "Sorcerer",
  3: "Taoist",
  4: "Arbalist",
  5: "Lancer",
  6: "Darkist",
  7: "Lionheart",
};

// Clases de Tailwind por rareza -- UNICA fuente de verdad para el color de cada grado,
// literal (no armada con `border-${x}` en runtime: Tailwind escanea el texto fuente para
// generar las clases, una interpolada no la detecta). "6" (Mitica) SI esta confirmado
// contra datos reales (Magic Stone de varios tipos aparecen en grado 6, ver GRADE_OPTIONS
// en lib/presets.ts). Cualquier lugar del codigo que pinte un badge/tile por grado tiene
// que importar esto, no mantener su propio mapa -- un mapa duplicado que se olvide del
// "6" es exactamente el bug real que esto reemplaza (app/RarityTile.tsx tenia su propio
// RARITY_TILE_STYLES hardcodeado de "1" a "5" sin "6", asi que un material Mitico caia en
// el estilo gris por defecto en el picker de tiles en vez de mostrar el badge Mitico --
// bug separado del token de color que ya se corrigio en globals.css).
export const RARITY_STYLES: Record<
  string,
  { border: string; borderSoft: string; text: string; bg: string; bgSoft: string }
> = {
  "1": { border: "border-common", borderSoft: "border-common/60", text: "text-common", bg: "bg-common", bgSoft: "bg-common-soft" },
  "2": { border: "border-uncommon", borderSoft: "border-uncommon/60", text: "text-uncommon", bg: "bg-uncommon", bgSoft: "bg-uncommon-soft" },
  "3": { border: "border-rare", borderSoft: "border-rare/60", text: "text-rare", bg: "bg-rare", bgSoft: "bg-rare-soft" },
  "4": { border: "border-epic", borderSoft: "border-epic/60", text: "text-epic", bg: "bg-epic", bgSoft: "bg-epic-soft" },
  "5": { border: "border-legendary", borderSoft: "border-legendary/60", text: "text-legendary", bg: "bg-legendary", bgSoft: "bg-legendary-soft" },
  "6": { border: "border-mythic", borderSoft: "border-mythic/60", text: "text-mythic", bg: "bg-mythic", bgSoft: "bg-mythic-soft" },
};

export const GRADE_STYLES: Record<string, { active: string; border: string }> = Object.fromEntries(
  Object.entries(RARITY_STYLES).map(([grade, s]) => [
    grade,
    { active: `${s.border} ${s.bgSoft} ${s.text}`, border: s.borderSoft },
  ]),
);

// Gradientes deterministicos por clase para el avatar-placeholder de las tarjetas de
// resultado -- no hay foto real de personaje en los datos de xdraco, asi que en vez de
// inventar una imagen se usa el mismo recurso que ya existe para avatares de usuario
// (app/avatars.ts) pero mapeado por clase en vez de aleatorio, para que una misma clase
// se vea siempre igual entre resultados.
const CLASS_GRADIENTS: Record<number, string> = {
  1: "linear-gradient(135deg, #e5202e, #7a0f17)",
  2: "linear-gradient(135deg, #2563eb, #0f2e8f)",
  3: "linear-gradient(135deg, #16a34a, #0a4a21)",
  4: "linear-gradient(135deg, #b45309, #5c2a04)",
  5: "linear-gradient(135deg, #7c3aed, #3b1377)",
  6: "linear-gradient(135deg, #db2777, #6b0f3a)",
  7: "linear-gradient(135deg, #0891b2, #0a4a52)",
};
export const CLASS_ACCENT: Record<number, string> = {
  1: "#f23545",
  2: "#60a5fa",
  3: "#4ade80",
  4: "#f59e0b",
  5: "#a78bfa",
  6: "#f472b6",
  7: "#22d3ee",
};

// Retrato real por clase+grado -- confirmado en vivo contra el CDN de MIR4
// (file.mir4global.com/xdraco-thumb/wallet/wallet_thumb_{clase}_{grado}_0.png devuelve 200
// para las 7 clases x los 4 grados). No es unico por cuenta (xdraco.com no expone ninguna
// foto/retrato por cuenta via API ni en su HTML -- confirmado chequeando ambos antes de
// construir esto), pero es arte real del juego, no un placeholder inventado. Mismo patron
// que ya usaba la landing (antes solo con datos mockup) -- centralizado aca para que
// cualquier lugar que muestre cuentas reales (Overview, Favoritos, etc.) pueda usarlo.
const CLASS_THUMB_NAMES: Record<number, string> = {
  1: "warrior",
  2: "sorcerer",
  3: "taoist",
  4: "arbalist",
  5: "lancer",
  6: "darkist",
  7: "lionheart",
};

export function classThumb(clase: number, grade: "uncommon" | "rare" | "epic" | "legendary"): string | null {
  const className = CLASS_THUMB_NAMES[clase];
  if (!className) return null;
  return `https://file.mir4global.com/xdraco-thumb/wallet/wallet_thumb_${className}_${grade}_0.png`;
}

// xdraco no expone ningun "grado" real de cuenta (eso existe para EQUIPO, no para
// personajes) -- esto es una aproximacion visual a ojo en base al Power Score, elegida
// para que las cuentas mas fuertes se vean con un retrato mas vistoso, no un dato real
// confirmado contra xdraco. Documentado a proposito para que no se lea como un hecho.
export function gradeForPowerScore(powerScore: number): "uncommon" | "rare" | "epic" | "legendary" {
  if (powerScore >= 400_000) return "legendary";
  if (powerScore >= 250_000) return "epic";
  if (powerScore >= 120_000) return "rare";
  return "uncommon";
}

// El thumb real de MIR4 (ver classThumb arriba) NO es un simple retrato -- es la tarjeta
// NFT entera, ya con su propio marco de diamante, fondo de color por clase, logo de MIR4 y
// el "+0" de nivel de mejora adentro de la imagen (confirmado mirando las 7 clases). Por
// eso, cuando hay thumb real, se muestra la tarjeta cuadrada entera (sin otro marco
// encima, seria redundante) en vez de recortarla en circulo -- un recorte circular corta
// mal la cara del personaje, que esta compuesta dentro del diamante propio de la imagen,
// no centrada como asumiria un circulo. El marco de diamante dibujado a mano (gradiente +
// borde por clase) queda SOLO para el fallback sin datos reales.
export function AccountAvatar({ clase, powerScore, size = 56 }: { clase?: number; powerScore?: number; size?: number }) {
  const gradient = CLASS_GRADIENTS[clase ?? 0] ?? "linear-gradient(135deg, #3a3f4d, #1a1d24)";
  const accent = CLASS_ACCENT[clase ?? 0] ?? "#6b7280";
  const label = CLASS_LABELS[clase ?? 0] ?? "?";
  const diamondSize = Math.round(size * 0.76);
  const thumb = clase && powerScore !== undefined ? classThumb(clase, gradeForPowerScore(powerScore)) : null;

  if (thumb) {
    return (
      <Image
        src={thumb}
        alt={label}
        width={size}
        height={size}
        className="shrink-0 rounded-lg object-cover"
        style={{ width: size, height: size }}
        title={label}
      />
    );
  }

  return (
    <div className="relative flex shrink-0 items-center justify-center" style={{ width: size, height: size }} title={label}>
      <div
        className="absolute rounded-md"
        style={{
          width: diamondSize,
          height: diamondSize,
          background: gradient,
          border: `1.5px solid ${accent}`,
          transform: "rotate(45deg)",
        }}
      />
      <svg width={size * 0.42} height={size * 0.42} viewBox="0 0 24 24" fill="none" className="relative text-white" aria-label={label}>
        <circle cx="12" cy="8.5" r="3.6" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="M4.5 19.5c1.2-3.6 4.2-5.5 7.5-5.5s6.3 1.9 7.5 5.5"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export function SlidersIcon({ className }: { className?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className={className}>
      <path d="M3 5h8M13 5h2M3 9h2M7 9h8M3 13h5M10 13h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="11" cy="5" r="1.6" stroke="currentColor" strokeWidth="1.5" fill="var(--bg)" />
      <circle cx="5" cy="9" r="1.6" stroke="currentColor" strokeWidth="1.5" fill="var(--bg)" />
      <circle cx="8" cy="13" r="1.6" stroke="currentColor" strokeWidth="1.5" fill="var(--bg)" />
    </svg>
  );
}

export function UsersIcon({ className }: { className?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className={className}>
      <circle cx="6.5" cy="6" r="2.6" stroke="currentColor" strokeWidth="1.5" />
      <path d="M2 15c.8-2.8 2.4-4.2 4.5-4.2S10.2 12.2 11 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M11.5 4.3a2.6 2.6 0 010 4.9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M12.5 10.9c1.8.3 3 1.5 3.6 4.1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function GridViewIcon({ className }: { className?: string }) {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" className={className}>
      <rect x="1.5" y="1.5" width="5" height="5" rx="1.4" stroke="currentColor" strokeWidth="1.3" />
      <rect x="8.5" y="1.5" width="5" height="5" rx="1.4" stroke="currentColor" strokeWidth="1.3" />
      <rect x="1.5" y="8.5" width="5" height="5" rx="1.4" stroke="currentColor" strokeWidth="1.3" />
      <rect x="8.5" y="8.5" width="5" height="5" rx="1.4" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

export function ListViewIcon({ className }: { className?: string }) {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" className={className}>
      <rect x="1.5" y="2.5" width="12" height="2.6" rx="1.3" stroke="currentColor" strokeWidth="1.3" />
      <rect x="1.5" y="6.2" width="12" height="2.6" rx="1.3" stroke="currentColor" strokeWidth="1.3" />
      <rect x="1.5" y="9.9" width="12" height="2.6" rx="1.3" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

export function ChevronDownIcon({ className }: { className?: string }) {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" className={className}>
      <path d="M2 3.5L5 6.5L8 3.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function HamburgerIcon({ className }: { className?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className={className}>
      <path d="M2.5 5h13M2.5 9h13M2.5 13h13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function CloseIcon({ className }: { className?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className={className}>
      <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function BellIcon({ className }: { className?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className={className}>
      <path
        d="M9 2.5c-2 0-3.5 1.6-3.5 3.7v2.4c0 .6-.2 1.2-.6 1.7l-.9 1.1c-.5.6-.1 1.6.7 1.6h8.6c.8 0 1.2-1 .7-1.6l-.9-1.1c-.4-.5-.6-1.1-.6-1.7V6.2C12.5 4.1 11 2.5 9 2.5z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M7.3 15.3a1.8 1.8 0 003.4 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function HomeIcon({ className }: { className?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className={className}>
      <path d="M2.5 8.5L9 3l6.5 5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 7.5V15h10V7.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7 15v-4h4v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PowerIcon({ className }: { className?: string }) {
  return (
    <svg width="13" height="13" viewBox="0 0 13 13" fill="none" className={className}>
      <path d="M7.2 1L3 7.2h3.2L5.5 12l4.3-6.4H6.6L7.2 1z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

// Reemplaza el glifo casero (una curva dibujada a mano que a 13px se leia mal, pedido del
// dueño dic 2026: "el icono del reset para cuando?") por lucide-react, mismo criterio que
// CategoryIcons.tsx/MarketingIcons.tsx.
export function ResetIcon({ className }: { className?: string }) {
  return <RotateCcw className={className} width={13} height={13} strokeWidth={1.8} />;
}

export function StopIcon({ className }: { className?: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className={className}>
      <rect x="3" y="3" width="8" height="8" rx="1.5" fill="currentColor" />
    </svg>
  );
}

export function ArrowRightIcon({ className }: { className?: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className={className}>
      <path d="M2 7h10M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Un icono simple por categoria de preset (materials/summons/equipment/boxes/other/
// custom) para el picker de objetos -- no son iconos reales del juego (esos son por
// item puntual, ItemSlot/IconGridTile), son solo para diferenciar las categorias del
// picker de un vistazo.
export function CategoryTypeIcon({ category, className }: { category: string; className?: string }) {
  switch (category) {
    case "materials":
      return (
        <svg viewBox="0 0 16 16" fill="none" className={className}>
          <path d="M6 2h4M6.5 2v3.2L3.8 10a2 2 0 001.8 3h4.8a2 2 0 001.8-3L9.5 5.2V2" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
      );
    case "summons":
      return (
        <svg viewBox="0 0 16 16" fill="none" className={className}>
          <path d="M8 1.5l1.2 3.3 3.3 1.2-3.3 1.2L8 10.5l-1.2-3.3-3.3-1.2 3.3-1.2L8 1.5z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M12.5 10l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6.6-1.6z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      );
    case "equipment":
      return (
        <svg viewBox="0 0 16 16" fill="none" className={className}>
          <path d="M8 1.5l5 1.8v3.9c0 3.2-2 5.8-5 7.3-3-1.5-5-4.1-5-7.3V3.3L8 1.5z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      );
    case "magic-stones":
      return (
        <svg viewBox="0 0 16 16" fill="none" className={className}>
          <path d="M8 1.5l3.3 2.6-1 4.1-2.3 2.3-2.3-2.3-1-4.1L8 1.5z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M4.7 4.1h6.6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case "boxes":
      return (
        <svg viewBox="0 0 16 16" fill="none" className={className}>
          <path d="M2 5l6-3 6 3-6 3-6-3z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M2 5v6l6 3 6-3V5M8 8v6" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      );
    case "custom":
      return (
        <svg viewBox="0 0 16 16" fill="none" className={className}>
          <path d="M11.5 2.5l2 2-7.8 7.8-2.6.6.6-2.6 7.8-7.8z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      );
    // Sub-categorias SOLO del picker de Materiales (ver lib/presets.ts, campo
    // subcategory) -- la categoria "materials" sola llego a ~66 presets en una lista
    // plana, asi que se agrupa en el mismo panel de rail que ya usaba Sundry.
    case "crafting":
      return (
        <svg viewBox="0 0 16 16" fill="none" className={className}>
          <path d="M2 11.5l3.5-3.5M9.5 2l4.5 4.5-2.5 2.5L7 4.5 9.5 2z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M5.5 8l2.5 2.5-4 4-1.5-1 3-5.5z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      );
    case "herbs":
      return (
        <svg viewBox="0 0 16 16" fill="none" className={className}>
          <path d="M8 14c-4-1-5.5-4.5-5.5-8.5C5.5 4 9 3 12.5 2c1 4.5-.5 8-4.5 9.5" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M8 14V8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case "gems":
      return (
        <svg viewBox="0 0 16 16" fill="none" className={className}>
          <path d="M3 6l2.5-3.5h5L13 6 8 13.5 3 6z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M3 6h10M5.5 2.5L8 6l2.5-3.5M8 6l-2 7.5M8 6l2 7.5" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
        </svg>
      );
    case "dragon":
      return (
        <svg viewBox="0 0 16 16" fill="none" className={className}>
          <path d="M8 2c2.8 0 4.5 2.2 4.5 5 0 3.3-2.3 6-4.5 7-2.2-1-4.5-3.7-4.5-7 0-2.8 1.7-5 4.5-5z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M8 5.5v5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 16 16" fill="none" className={className}>
          <circle cx="4.5" cy="8" r="1.3" fill="currentColor" />
          <circle cx="8" cy="8" r="1.3" fill="currentColor" />
          <circle cx="11.5" cy="8" r="1.3" fill="currentColor" />
        </svg>
      );
  }
}

export function ClockIcon({ className }: { className?: string }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className={className}>
      <circle cx="6" cy="6" r="4.6" stroke="currentColor" strokeWidth="1.3" />
      <path d="M6 3.4V6l1.8 1.2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Recibe el t() del namespace que lo llama (no tiene uno propio: es una funcion
// comun, no un componente) -- asi "hace X min" sale en el idioma de la UI en vez de
// quedar hardcodeado en español sin importar el locale.
type TimeAgoTranslator = (key: string, values?: Record<string, number | string>) => string;

export function timeAgo(t: TimeAgoTranslator, iso?: string): string {
  if (!iso) return t("timeNever");
  const diffMs = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return t("timeJustNow");
  if (minutes < 60) return t("timeMinutesAgo", { count: minutes });
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return t("timeHoursAgo", { count: hours });
  const days = Math.floor(hours / 24);
  return t("timeDaysAgo", { count: days });
}

// Candado para el boton de Buscar cuando el usuario no tiene suscripcion activa -- ya no
// existe busqueda gratis (nov 2026), asi que el boton se muestra bloqueado DE ENTRADA en
// vez de dejar que llene todo el formulario y recien se entere con el 402.
export function LockIcon({ className }: { className?: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className={className}>
      <rect x="3" y="6.3" width="8" height="6" rx="1.6" stroke="currentColor" strokeWidth="1.3" />
      <path d="M4.5 6.3V4.7a2.5 2.5 0 015 0v1.6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function ExternalLinkIcon({ className }: { className?: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className={className}>
      <path
        d="M5 3H3.5A1.5 1.5 0 002 4.5v6A1.5 1.5 0 003.5 12h6a1.5 1.5 0 001.5-1.5V9M8 2h4v4M11.5 2.5L6 8"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Preview grande al pasar el mouse (o foco por teclado) -- pedido explicito del dueño,
// dic 2026: "como ahora las imagenes son pequenas deberias de hacer que cuando pase el
// mouse por encima poder ver... la imagen mas grande el nombre y alguno que otro dato no
// solo en los equipos sino en tickets y demas". Envuelve CUALQUIER tile/fila de item
// (ItemSlot, IconGridTile, CompactItemRow de analizar/page.tsx) sin que ese componente
// tenga que saber de esto -- grade/tier/quantity son todos opcionales, el panel solo
// muestra lo que le llega. CSS puro (group-hover/focus-within), sin JS de posicionamiento:
// se ancla abajo del tile y se centra, con suficiente z-index para flotar sobre el grid.
export function ItemHoverCard({
  iconUrl,
  label,
  grade,
  tier,
  quantity,
  comerciable,
  children,
}: {
  iconUrl: string;
  label: string;
  grade?: string;
  tier?: string;
  quantity?: number;
  // Pedido explicito del dueño, dic 2026: "el puntico verde no es tan distintivo aparte
  // que la leyenda de si algo en trade o no esta abajo" -- el puntito de la esquina del
  // tile se queda (sigue sirviendo para escanear varios items de un vistazo), pero aca se
  // suma la palabra entera, visible apenas pasas el mouse por CUALQUIER item de la pagina,
  // sin tener que ir a buscar la leyenda que solo vive pegada a la seccion de Equipado.
  comerciable?: boolean;
  children: React.ReactNode;
}) {
  const gradeLabel = grade ? GRADE_OPTIONS.find((g) => g.code === grade)?.label : undefined;
  const tierLabel = tier && tier !== "0" ? TIER_OPTIONS.find((t) => t.code === tier)?.label : undefined;
  return (
    <div tabIndex={0} className="group/preview relative outline-none">
      {children}
      <div className="pointer-events-none absolute left-1/2 top-full z-50 mt-2 hidden w-44 -translate-x-1/2 flex-col items-center gap-1.5 rounded-lg border border-line bg-surface p-3 opacity-0 shadow-lg transition group-hover/preview:flex group-hover/preview:opacity-100 group-focus-within/preview:flex group-focus-within/preview:opacity-100">
        <Image src={iconUrl} alt="" width={64} height={64} unoptimized className="h-16 w-16 object-contain" />
        <span className="line-clamp-2 text-center text-xs font-medium text-text">{label}</span>
        {(gradeLabel || tierLabel) && (
          <span className="text-center text-[10px] text-text-dim">
            {[gradeLabel, tierLabel].filter(Boolean).join(" · ")}
          </span>
        )}
        {comerciable !== undefined && (
          <span
            className={`flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${
              comerciable ? "border-positive bg-positive-soft text-positive" : "border-line bg-bg text-text-dim"
            }`}
          >
            <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${comerciable ? "bg-positive" : "bg-text-dim"}`} />
            {comerciable ? "Comerciable" : "Bound"}
          </span>
        )}
        {quantity !== undefined && (
          <span className="font-data text-[11px] font-semibold text-accent tabular">×{quantity.toLocaleString("es")}</span>
        )}
      </div>
    </div>
  );
}

// `unoptimized` en ambos tiles: son thumbnails chiquitos que ya vienen pre-resizeados de
// la CDN de mir4global (ver -thumb en la URL) -- sin esto, next/image los re-procesa server
// side (sharp) uno por uno, y con decenas de items por resultado de busqueda eso le pegaba
// fuerte al server en cada busqueda (reporte del usuario, nov 2026).
//
// Tamano base subido de h-9/icono 28px a h-11/icono 34px (dic 2026, pedido del dueño: "el
// size base tambien esta muy pequeno") -- tier es opcional y solo tiene sentido para
// equipo (lib/presets.ts, TIER_OPTIONS), el resto de los llamadores simplemente no lo pasa.
export function ItemSlot({
  iconUrl,
  label,
  grade,
  tier,
  comerciable,
}: {
  iconUrl: string;
  label: string;
  grade?: string;
  tier?: string;
  comerciable?: boolean;
}) {
  const border = (grade && GRADE_STYLES[grade]?.border) || "border-line";
  const title = comerciable === undefined ? label : `${label} (${comerciable ? "comerciable" : "bound"}, inferido)`;
  return (
    <ItemHoverCard iconUrl={iconUrl} label={label} grade={grade} tier={tier} comerciable={comerciable}>
      <div
        title={title}
        className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-md border bg-bg p-1 ${border}`}
      >
        <Image src={iconUrl} alt={label} width={34} height={34} unoptimized className="h-full w-full object-contain" />
        {comerciable !== undefined && (
          <span
            className={`absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-bg ${
              comerciable ? "bg-positive" : "bg-text-dim"
            }`}
          />
        )}
      </div>
    </ItemHoverCard>
  );
}

// Tile estilo inventario del juego: icono grande cuadrado, borde por rareza, cantidad
// superpuesta abajo a la derecha -- para grids densos de materiales/tickets en vez de
// filas de lista (ItemSlot de arriba es para loadouts equipados, no para grids grandes).
// Tamano base subido de 48px a 56px de icono, mismo pedido que ItemSlot.
export function IconGridTile({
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
      <div
        title={title}
        className={`relative flex aspect-square flex-col items-center justify-center rounded-lg border-2 bg-bg p-2.5 ${border}`}
      >
        <Image src={iconUrl} alt={label} width={56} height={56} unoptimized className="h-full w-full object-contain" />
        <span className="absolute bottom-0.5 right-1 rounded bg-bg/80 px-0.5 font-data text-[11px] font-semibold text-text tabular">
          {quantity.toLocaleString("es")}
        </span>
        {comerciable !== undefined && (
          <span
            className={`absolute left-1 top-1 h-2.5 w-2.5 rounded-full border-2 border-bg ${
              comerciable ? "bg-positive" : "bg-text-dim"
            }`}
          />
        )}
      </div>
    </ItemHoverCard>
  );
}

// Fila compacta para el modal "Ver todos los resultados" (ver app/ResultsList.tsx) --
// a diferencia de la tarjeta inline (que muestra equipo/materiales completos), esto es
// solo lo que el dueño pidio ver "de reojo": avatar, nivel/clase, poder, precio. Un solo
// componente reusado por las 5 pantallas de busqueda en vez de 5 filas compactas casi
// iguales.
export function CompactMatchRow({
  clase,
  nivel,
  servidor,
  poder,
  precioUsd,
  url,
  classLabel,
  levelAbbrev,
  viewLabel,
}: {
  clase: number;
  nivel: number;
  servidor: string;
  poder: number;
  precioUsd: number;
  url: string;
  classLabel: string | number;
  levelAbbrev: string;
  viewLabel: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg px-2.5 py-2 transition hover:bg-surface-hover">
      <AccountAvatar clase={clase} powerScore={poder} size={34} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium text-text">
          {levelAbbrev} {nivel} · {classLabel}
        </p>
        <p className="truncate text-[11px] text-text-dim">{servidor || "—"}</p>
      </div>
      <span className="flex shrink-0 items-center gap-1 text-[11px] text-text-dim">
        <PowerIcon />
        {poder.toLocaleString("es")}
      </span>
      <span className="shrink-0 font-data text-sm text-accent tabular">${precioUsd.toFixed(2)}</span>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={viewLabel}
        title={viewLabel}
        className="flex shrink-0 items-center justify-center rounded-lg border border-line p-1.5 text-text-dim transition hover:border-accent hover:text-accent"
      >
        <ExternalLinkIcon />
      </a>
    </div>
  );
}

export function SearchIcon({ className = "shrink-0 text-text-dim" }: { className?: string }) {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" className={className}>
      <circle cx="6.5" cy="6.5" r="4.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M10 10L13 13" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function ChevronRightIcon({ className }: { className?: string }) {
  return (
    <svg width="9" height="9" viewBox="0 0 9 9" fill="none" className={className}>
      <path d="M1.5 0.5L7.5 4.5L1.5 8.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Campo numerico compacto -- precio/nivel/poder/cantidad, todo el mismo tamaño chico con
// label arriba, para que la "fila de esenciales" (los 2-3 filtros que de verdad importan
// primero: precio, nivel, poder) quede como UNA fila densa de inputs chicos en vez de
// bloques grandes repartidos uno por fila. Reusado por las 5 paginas de busqueda -- antes
// cada pagina tenia su propia copia (Pvp/Mineros) o usaba MoneyField/NumberField de fila
// completa (Legendarios/Tickets/RichCategorySearch), lo que hacia que esas 3 paginas se
// vieran mas "apiladas" que Pvp/Mineros sin ninguna razon real.
export function CompactField({
  label,
  value,
  onChange,
  prefix,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  prefix?: string;
}) {
  return (
    <label className="flex min-w-0 flex-col gap-1">
      <span className="truncate text-[11px] text-text-dim">{label}</span>
      <div className="flex min-w-0 items-center gap-1 rounded-lg border border-line bg-bg px-2.5 py-1.5 transition focus-within:border-accent">
        {prefix && <span className="shrink-0 text-xs text-text-dim">{prefix}</span>}
        <input
          type="number"
          min={0}
          value={Number.isNaN(value) ? "" : value}
          onChange={(e) => onChange(e.target.valueAsNumber)}
          className="w-full min-w-0 bg-transparent font-data text-sm text-text tabular outline-none"
        />
      </div>
    </label>
  );
}

// Tira de pestañas-pildora para alternar entre GRUPOS de filtros secundarios (ej. "Clase
// y region" vs "Combate y potencial" en Pvp) en vez de apilar un acordeon por grupo uno
// debajo del otro -- un solo panel de contenido a la vez, el resto no ocupa espacio en la
// pagina aunque este cerrado. Pensado para vivir DENTRO de un MoreFiltersDisclosure.
export function FilterTabs({
  tabs,
  active,
  onChange,
}: {
  tabs: { key: string; label: string; badge?: number }[];
  active: string;
  onChange: (key: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {tabs.map((tab) => {
        const isActive = tab.key === active;
        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => onChange(tab.key)}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
              isActive ? "bg-accent text-accent-ink" : "border border-line text-text-dim hover:border-accent hover:text-accent"
            }`}
          >
            {tab.label}
            {!!tab.badge && (
              <span
                className={`flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] ${
                  isActive ? "bg-accent-ink/20 text-accent-ink" : "bg-accent-soft text-accent"
                }`}
              >
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// Acordeon unico y deliberadamente discreto (gris, sin acento) para TODO lo que no es el
// filtro principal de la categoria -- en vez de 3-4 secciones con el mismo peso visual
// (mismo borde, mismo tamaño) apiladas una tras otra, que es exactamente lo que hacia que
// estas paginas se vieran "todo igual de importante" (feedback del dueño, nov 2026). Por
// defecto cerrado: el power user que ya sabe que quiere precio+nivel+el filtro principal
// no tiene que scrollear pasando por cosas que casi nunca toca.
export function MoreFiltersDisclosure({
  label,
  badge,
  children,
  defaultOpen = false,
}: {
  label: string;
  badge?: number;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details open={defaultOpen} className="group mt-3 rounded-xl border border-line/70">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3.5 py-2.5 text-sm text-text-dim transition hover:text-text [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2">
          <ChevronRightIcon className="shrink-0 text-text-dim transition-transform group-open:rotate-90" />
          {label}
        </span>
        {!!badge && <span className="rounded-full bg-line px-2 py-0.5 text-[11px] text-text-dim">{badge}</span>}
      </summary>
      <div className="flex flex-col gap-4 border-t border-line/70 p-3.5">{children}</div>
    </details>
  );
}

// Marco "elevado" para EL filtro cabecera de cada categoria (Conquista en Mineros, stats
// de crafteo en Legendarios, el grid de presets en Materiales/Equipamiento/etc, los tipos
// de ticket en Tickets) -- mismo panel achaflanado + resplandor que ya usan MarketStrip y
// el panel "ultimas publicadas" del dashboard (ver dashboard/page.tsx), para que el filtro
// que de verdad importa en cada pantalla de busqueda tenga el mismo lenguaje "de juego"
// que el resto de la app en vez de quedarse en el look de caja plana tipo SaaS (pedido
// explicito del dueño, nov 2026: "el frontend y ui es una mierda... haz todo desde cero").
export function PrimaryFilterFrame({
  title,
  hint,
  badge,
  children,
}: {
  title: string;
  hint?: string;
  badge?: number;
  children: React.ReactNode;
}) {
  return (
    <div className="panel-angular-md glow-drop-accent mt-4 border border-line bg-surface">
      <div className="flex items-center justify-between gap-2 border-b border-line bg-accent-soft/40 px-4 py-3.5">
        <div>
          <h3 className="font-display text-base font-semibold text-accent">{title}</h3>
          {hint && <p className="mt-0.5 text-xs text-text-dim">{hint}</p>}
        </div>
        {!!badge && <span className="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 text-xs text-accent">{badge}</span>}
      </div>
      <div className="flex flex-col gap-3 px-4 py-4">{children}</div>
    </div>
  );
}
