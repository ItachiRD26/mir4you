// Iconos de la lista plana de stats de PvP (pedido explicito del dueño, nov 2026: "cada
// uno con un logotipo de referencia junto con su nombre"). Con 26 stats del catalogo +
// Ataque Fisico/Magico serian 28 glifos completamente distintos de pensar y dibujar --
// en vez de eso, cada stat usa un icono de TEMA (uno por concepto: Critico, Habilidad,
// Golpe, JcJ, Aturdir, etc) + una insignia modificadora en la esquina (triangulo arriba
// = Aumento/Exito, triangulo abajo = Reduccion/Resistencia, sin insignia = el stat base
// sin par, como Precision o Critico solo). Las parejas "Aumento de X / Reduccion de X"
// comparten el mismo icono de tema a proposito -- el texto + la insignia ya las
// distinguen, y asi el ojo aprende "ese icono = esa familia de stat" en vez de 26 dibujos
// sin relacion entre si.
type IconProps = { className?: string };
const STROKE = 1.5;

export function SpellAtkIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <circle cx="10" cy="10" r="3.2" stroke="currentColor" strokeWidth={STROKE} />
      <path d="M10 3v2M10 15v2M3 10h2M15 10h2M5.4 5.4l1.4 1.4M13.2 13.2l1.4 1.4M5.4 14.6l1.4-1.4M13.2 6.8l1.4-1.4" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" />
    </svg>
  );
}

export function PhysAtkIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M4 16L14.5 5.5M14.5 5.5h-3.2M14.5 5.5v3.2" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 16l-.8 2.8L6 18" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function AccuracyIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <circle cx="10" cy="10" r="6.5" stroke="currentColor" strokeWidth={STROKE} />
      <circle cx="10" cy="10" r="2.2" stroke="currentColor" strokeWidth={STROKE} />
      <path d="M10 2v2.3M10 15.7V18M2 10h2.3M15.7 10H18" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" />
    </svg>
  );
}

export function EvasionIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M3 13c2-5 5.5-7.5 9-7.5" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" />
      <path d="M8.8 3.3l3.2 2.2-3 2.6" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4.5 16l2-2.4M8 17l1.6-3" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" />
    </svg>
  );
}

// Critico (solo, y base compartida de Aumento/Reduccion de Daño Critico) -- estrella de
// impacto de 4 puntas, distinta de la de Favoritos (5 puntas, ver CategoryIcons.tsx).
export function CritIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M10 2.5c.6 3 2.3 4.7 5.3 5.3-3 .6-4.7 2.3-5.3 5.3-.6-3-2.3-4.7-5.3-5.3 3-.6 4.7-2.3 5.3-5.3z" stroke="currentColor" strokeWidth={STROKE} strokeLinejoin="round" />
      <path d="M15 14.5l.9 1.8 1.8.9-1.8.9-.9 1.8-.9-1.8-1.8-.9 1.8-.9.9-1.8z" fill="currentColor" />
    </svg>
  );
}

// Evasion de Critico -- escudo con una grieta de estrella, "resistir el golpe critico".
export function CritEvaIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M10 2.3l6 2.2v4.6c0 4-2.5 7.2-6 8.6-3.5-1.4-6-4.6-6-8.6V4.5l6-2.2z" stroke="currentColor" strokeWidth={STROKE} strokeLinejoin="round" />
      <path d="M10 6.3l1.3 2.6 2.9.3-2.1 2 .5 2.8-2.6-1.4-2.6 1.4.5-2.8-2.1-2 2.9-.3L10 6.3z" stroke="currentColor" strokeWidth={1.1} strokeLinejoin="round" />
    </svg>
  );
}

// Habilidad (Aumento/Reduccion de Daño de Habilidad) -- varita con destello, distinto del
// circulo-de-bruju de Ataque Magico (ese es el stat base, este es un modificador de skill).
export function SkillIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M4 16l7-7" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" />
      <path d="M12.5 3.5l1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2z" stroke="currentColor" strokeWidth={1.2} strokeLinejoin="round" />
      <circle cx="16" cy="9.5" r="1" fill="currentColor" />
    </svg>
  );
}

// Golpe (Bash Aumento/Reduccion) -- puño de impacto.
export function BashIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M6 11V7a1.6 1.6 0 013.2 0v2.3M9.2 9.3V6.3a1.6 1.6 0 013.2 0v3M12.4 9.5V7.8a1.5 1.5 0 013 0V12c0 3.3-2 5.7-5.2 5.7-2 0-3.3-.7-4.5-2.3L3 11.8c-.6-.8.5-1.9 1.3-1.2l1.7 1.5" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Basico (Basic Aumento/Reduccion) -- un solo tajo con lineas de movimiento detras,
// distinto del puño (Golpe) y de PhysAtk (que tiene mango/empuñadura dibujados). Primer
// intento (2 diagonales cruzadas) se leia como una X de cancelar -- un solo trazo con
// estela resuelve la ambiguedad.
export function BasicIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M5 15L15 5" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" />
      <path d="M9 4.3l1.5 1.5M11.8 7l1.5 1.5" stroke="currentColor" strokeWidth={1.1} strokeLinecap="round" opacity="0.5" />
    </svg>
  );
}

// Todo (All Aumento/Reduccion) -- asterisco radiante, "aplica a todo tipo de daño".
export function AllIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M10 3v14M3.5 6.5l13 7M16.5 6.5l-13 7" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" />
    </svg>
  );
}

// Aturdido (Stun Exito/Resistencia) -- estrellitas mareadas orbitando.
export function StunIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <circle cx="10" cy="10" r="6" stroke="currentColor" strokeWidth={STROKE} strokeDasharray="2.2 2.6" />
      <path d="M7.3 8.3l1 1-1 1M12.7 8.3l-1 1 1 1" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Debilitacion (Exito/Resistencia) -- flecha cayendo, "te baja el rendimiento".
export function DebilitationIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M10 3v10.5M6.3 10.3L10 14l3.7-3.7" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 16.5h10" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" />
    </svg>
  );
}

// Silencio (Exito/Resistencia) -- globo de dialogo tachado.
export function SilenceIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M3.5 5.5h13a1 1 0 011 1v5.5a1 1 0 01-1 1H9l-3.3 2.8v-2.8H3.5a1 1 0 01-1-1V6.5a1 1 0 011-1z" stroke="currentColor" strokeWidth={STROKE} strokeLinejoin="round" />
      <path d="M4 16L16 4" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" />
    </svg>
  );
}

// Derribo (Exito/Resistencia) -- impacto contra el piso.
export function KnockdownIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M10 3v8" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" />
      <path d="M6.8 8.3L10 11l3.2-2.7" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3.5 15.5h4M8.5 15.5h3M13 15.5h3.5" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" />
    </svg>
  );
}

// Reduccion de Reutilizacion de Habilidad -- reloj con flecha de refresco.
export function CooldownIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M15.8 7.3A6.5 6.5 0 103.5 10" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" />
      <path d="M13.5 4.2l2.3 3.1 3.2-1.2" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 7v3.3l2.4 1.4" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Reduccion de Costo de MP -- gota con flecha hacia abajo.
export function MpCostIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M10 2.8c2.6 3.3 4.2 6 4.2 8.2a4.2 4.2 0 11-8.4 0c0-2.2 1.6-4.9 4.2-8.2z" stroke="currentColor" strokeWidth={STROKE} strokeLinejoin="round" />
      <path d="M10 10v4.3M8.2 12.5l1.8 1.8 1.8-1.8" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// HP -- corazon, el stat base de vida.
export function HpIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M10 16.5s-6.3-3.8-6.3-8.3a3.7 3.7 0 016.3-2.6 3.7 3.7 0 016.3 2.6c0 4.5-6.3 8.3-6.3 8.3z" stroke="currentColor" strokeWidth={STROKE} strokeLinejoin="round" />
    </svg>
  );
}

// MP -- gota lisa, sin flecha (distinta de MpCostIcon, que es el modificador "reducir
// costo", esta es el stat base del pool de mana).
export function MpIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M10 2.8c2.6 3.3 4.2 6 4.2 8.2a4.2 4.2 0 11-8.4 0c0-2.2 1.6-4.9 4.2-8.2z" stroke="currentColor" strokeWidth={STROKE} strokeLinejoin="round" />
    </svg>
  );
}

// Defensa Fisica -- escudo liso.
export function PhysDefIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M10 2.3l6 2.2v4.6c0 4-2.5 7.2-6 8.6-3.5-1.4-6-4.6-6-8.6V4.5l6-2.2z" stroke="currentColor" strokeWidth={STROKE} strokeLinejoin="round" />
    </svg>
  );
}

// Defensa Magica -- mismo escudo + un rombo arcano adentro, distinto del escudo liso de
// PhysDef y del escudo+estrella de CritEva.
export function SpellDefIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M10 2.3l6 2.2v4.6c0 4-2.5 7.2-6 8.6-3.5-1.4-6-4.6-6-8.6V4.5l6-2.2z" stroke="currentColor" strokeWidth={STROKE} strokeLinejoin="round" />
      <path d="M10 6.8l2.2 3.2L10 13.2l-2.2-3.2L10 6.8z" stroke="currentColor" strokeWidth={1.1} strokeLinejoin="round" />
    </svg>
  );
}

// Potencial PvP -- medidor en arco con aguja, "cuanto invertiste en el arbol".
export function PvpPotentialIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M3 14a7 7 0 0114 0" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" />
      <path d="M10 14l3.5-5" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" />
      <circle cx="10" cy="14" r="1.1" fill="currentColor" />
    </svg>
  );
}

// Codex -- libro abierto con marcador, se usa aparte de esta lista (pedido explicito del
// dueño: "el codice tambien ponlo pero aparte porque es aparte eso").
export function CodexIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M10 5c-1.3-1-3-1.5-5.5-1.5v11c2.5 0 4.2.5 5.5 1.5 1.3-1 3-1.5 5.5-1.5v-11C13 3.5 11.3 4 10 5z" stroke="currentColor" strokeWidth={STROKE} strokeLinejoin="round" />
      <path d="M10 5v11" stroke="currentColor" strokeWidth={STROKE} />
    </svg>
  );
}

export type StatModifier = "boost" | "reduction" | "success" | "resist" | null;

// Insignia pequeña en la esquina del icono -- triangulo arriba (Aumento/Exito, color
// acento) o triangulo abajo (Reduccion/Resistencia, color mas apagado), igual al patron
// del check de RarityTile (badge en -right-1.5 -top-1.5). Sin insignia para los stats
// sueltos sin pareja Aumento/Reduccion (Precision, Evasion, Critico solo, Ataque Fisico/
// Magico, Codex).
export function StatModifierBadge({ modifier }: { modifier: StatModifier }) {
  if (!modifier) return null;
  const isUp = modifier === "boost" || modifier === "success";
  return (
    <span
      className={`absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-bg ${
        isUp ? "bg-accent" : "bg-text-dim"
      }`}
    >
      <svg width="7" height="7" viewBox="0 0 10 10" fill="none">
        <path
          d={isUp ? "M2 7l3-4 3 4" : "M2 3l3 4 3-4"}
          stroke="var(--accent-ink)"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

// Monstruo (Aumento/Reduccion de Daño de Ataque de Monstruos) -- cara angulosa con
// colmillos, distinta de Bash (puño) y de Boss (con cuernos, ver abajo).
function MonsterIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M10 3.5c3 0 5.3 2.3 5.3 5.8 0 2.8-1.6 5-3.5 6.3l-1.8-1.5-1.8 1.5c-1.9-1.3-3.5-3.5-3.5-6.3 0-3.5 2.3-5.8 5.3-5.8z" stroke="currentColor" strokeWidth={STROKE} strokeLinejoin="round" />
      <path d="M7.3 9.5l1 1.8M12.7 9.5l-1 1.8" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" />
      <path d="M8.3 13.2l.4 1.6M11.7 13.2l-.4 1.6" stroke="currentColor" strokeWidth={1.1} strokeLinecap="round" />
    </svg>
  );
}

// Jefe (Aumento/Reduccion de Daño de Ataque de Jefe) -- misma cara base + cuernos, un
// jefe es "un monstruo mas grande".
function BossIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M5.3 5.3L3.5 2M14.7 5.3L16.5 2" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" />
      <path d="M10 3.5c3 0 5.3 2.3 5.3 5.8 0 2.8-1.6 5-3.5 6.3l-1.8-1.5-1.8 1.5c-1.9-1.3-3.5-3.5-3.5-6.3 0-3.5 2.3-5.8 5.3-5.8z" stroke="currentColor" strokeWidth={STROKE} strokeLinejoin="round" />
      <path d="M7.3 9.5l1 1.8M12.7 9.5l-1 1.8" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" />
    </svg>
  );
}

// Precision contra Monstruos -- mismo crosshair de AccuracyIcon + marca de colmillo.
function MonsterAccuracyIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <circle cx="9.5" cy="9.5" r="6" stroke="currentColor" strokeWidth={STROKE} />
      <path d="M9.5 2v2.2M9.5 14.8V17M2 9.5h2.2M14.8 9.5H17" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" />
      <path d="M8 10l1.5-2 1.5 2" stroke="currentColor" strokeWidth={1.1} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Evasion contra Monstruos -- mismo motivo de EvasionIcon + marca de colmillo.
function MonsterEvaIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M3 13c2-5 5.5-7.5 9-7.5" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" />
      <path d="M8.8 3.3l3.2 2.2-3 2.6" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12.5 13l1.3 2M15.5 13l-1.3 2" stroke="currentColor" strokeWidth={1.1} strokeLinecap="round" />
    </svg>
  );
}

// Poder Antidemonios -- sello/runa circular, motivo de "ward" contra demonios.
function AntidemonIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth={STROKE} />
      <path d="M10 5.5l3 2.2-1.1 3.6H8.1L7 7.7l3-2.2z" stroke="currentColor" strokeWidth={1.2} strokeLinejoin="round" />
      <path d="M10 11.3V14.5" stroke="currentColor" strokeWidth={1.1} strokeLinecap="round" />
    </svg>
  );
}

// Vida -- corazon con un brote, distinto del corazon liso de HpIcon (PS/HP base).
function LifeIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M10 16.2s-5.8-3.5-5.8-7.6a3.4 3.4 0 015.8-2.4 3.4 3.4 0 015.8 2.4c0 4.1-5.8 7.6-5.8 7.6z" stroke="currentColor" strokeWidth={STROKE} strokeLinejoin="round" />
      <path d="M10 10.5V6.8M10 6.8c0-1.1.7-1.8 1.6-1.8" stroke="currentColor" strokeWidth={1.1} strokeLinecap="round" />
    </svg>
  );
}

export const STAT_ICON_DEF: Record<string, { Icon: React.ComponentType<IconProps>; modifier: StatModifier }> = {
  accuracy: { Icon: AccuracyIcon, modifier: null },
  evasion: { Icon: EvasionIcon, modifier: null },
  crit: { Icon: CritIcon, modifier: null },
  critEva: { Icon: CritEvaIcon, modifier: null },
  critDmgBoost: { Icon: CritIcon, modifier: "boost" },
  critDmgReduction: { Icon: CritIcon, modifier: "reduction" },
  bashDmgBoost: { Icon: BashIcon, modifier: "boost" },
  bashDmgReduction: { Icon: BashIcon, modifier: "reduction" },
  pvpDmgBoost: { Icon: PvpThemeIcon, modifier: "boost" },
  pvpDmgReduction: { Icon: PvpThemeIcon, modifier: "reduction" },
  skillDmgBoost: { Icon: SkillIcon, modifier: "boost" },
  skillDmgReduction: { Icon: SkillIcon, modifier: "reduction" },
  allDmgBoost: { Icon: AllIcon, modifier: "boost" },
  allDmgReduction: { Icon: AllIcon, modifier: "reduction" },
  basicDmgBoost: { Icon: BasicIcon, modifier: "boost" },
  basicDmgReduction: { Icon: BasicIcon, modifier: "reduction" },
  stunSuccess: { Icon: StunIcon, modifier: "success" },
  stunResist: { Icon: StunIcon, modifier: "resist" },
  debilitationSuccess: { Icon: DebilitationIcon, modifier: "success" },
  debilitationResist: { Icon: DebilitationIcon, modifier: "resist" },
  silenceSuccess: { Icon: SilenceIcon, modifier: "success" },
  silenceResist: { Icon: SilenceIcon, modifier: "resist" },
  knockdownSuccess: { Icon: KnockdownIcon, modifier: "success" },
  knockdownResist: { Icon: KnockdownIcon, modifier: "resist" },
  skillCooldownReduction: { Icon: CooldownIcon, modifier: "reduction" },
  mpCostReduction: { Icon: MpCostIcon, modifier: "reduction" },
  monsterDmgBoost: { Icon: MonsterIcon, modifier: "boost" },
  monsterDmgReduction: { Icon: MonsterIcon, modifier: "reduction" },
  bossDmgBoost: { Icon: BossIcon, modifier: "boost" },
  bossDmgReduction: { Icon: BossIcon, modifier: "reduction" },
  monsterAccuracyBoost: { Icon: MonsterAccuracyIcon, modifier: "boost" },
  monsterEvaBoost: { Icon: MonsterEvaIcon, modifier: "boost" },
  antidemonPower: { Icon: AntidemonIcon, modifier: null },
  life: { Icon: LifeIcon, modifier: null },
};

// PvP (dmg boost/reduction) reusa el mismo motivo de espadas cruzadas que ya representa
// "PvP" en toda la app (ver PvpIcon en app/CategoryIcons.tsx) -- declarado aca abajo de
// STAT_ICON_DEF por la referencia circular de nombre, se reexporta igual.
function PvpThemeIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M3.3 3.3l5.1 5.1M3.3 3.3l1 3.4-3.4-1 2.4-2.4z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M16.7 3.3l-5.1 5.1M16.7 3.3l-1 3.4 3.4-1-2.4-2.4z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M8.4 8.6l-6 6 2 2 6-6M11.6 8.6l6 6-2 2-6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
