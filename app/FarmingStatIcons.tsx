// Iconos de los 16 stats de farmeo (lib/farmingStats.ts) -- mismo lenguaje plano que
// PvpStatIcons.tsx, pero sin insignia modificadora: a diferencia de PvP, ninguno de estos
// tiene una pareja "Aumento/Reduccion" (son todos "X Boost" en una sola direccion), asi
// que un icono por stat alcanza, sin necesidad del sistema de badge.
type IconProps = { className?: string };
const STROKE = 1.5;

// Experiencia de caza -- libro con flecha ascendente.
export function HuntingExpIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M3.5 4.5c2-1 4.5-1 6.5.5 2-1.5 4.5-1.5 6.5-.5v10c-2-1-4.5-1-6.5.5-2-1.5-4.5-1.5-6.5-.5v-10z" stroke="currentColor" strokeWidth={STROKE} strokeLinejoin="round" />
      <path d="M10 5v10" stroke="currentColor" strokeWidth={STROKE} />
    </svg>
  );
}

// Ganancia de Cobre -- moneda lisa (mismo motivo que CopperIcon de ResourceIcons.tsx).
export function CopperGainIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth={STROKE} />
      <circle cx="10" cy="10" r="4" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
}

// Ganancia de Energia -- rayo (mismo motivo que EnergyIcon de ResourceIcons.tsx).
export function EnergyGainIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M11 2.5L4.5 11.5h4.3L8.3 17.5l7-9.8H10.8L11 2.5z" stroke="currentColor" strokeWidth={STROKE} strokeLinejoin="round" />
    </svg>
  );
}

// Ganancia de Acero Oscuro -- lingote.
export function DarksteelGainIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M3.5 12.5l1.3-5h10.4l1.3 5-1.3 5H4.8l-1.3-5z" stroke="currentColor" strokeWidth={STROKE} strokeLinejoin="round" />
    </svg>
  );
}

// Probabilidad de Drop -- caja con flecha cayendo adentro.
export function DropChanceIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M3.5 7.3L10 4l6.5 3.3L10 10.5 3.5 7.3z" stroke="currentColor" strokeWidth={STROKE} strokeLinejoin="round" />
      <path d="M3.5 7.3v6l6.5 3.2v-6M16.5 7.3v6L10 16.5" stroke="currentColor" strokeWidth={STROKE} strokeLinejoin="round" />
    </svg>
  );
}

// Probabilidad de Drop de Suerte -- misma caja + estrella, "ademas con un golpe de suerte".
export function LuckyDropChanceIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M3.5 8.6L9 5.8l5.5 2.8L9 11.4 3.5 8.6z" stroke="currentColor" strokeWidth={1.3} strokeLinejoin="round" />
      <path d="M3.5 8.6v5.6L9 17v-5.6M14.5 8.6v3.3" stroke="currentColor" strokeWidth={1.3} strokeLinejoin="round" />
      <path d="M15.5 3l.8 1.7 1.7.8-1.7.8-.8 1.7-.8-1.7-1.7-.8 1.7-.8.8-1.7z" fill="currentColor" />
    </svg>
  );
}

// Velocidad de Recoleccion -- mano recogiendo una planta/brote.
export function GatheringIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M10 17c0-5 1-7.5 4-9.5-.5 3.3-1.3 5-4 9.5z" stroke="currentColor" strokeWidth={STROKE} strokeLinejoin="round" />
      <path d="M10 17c0-3.7-.8-5.7-3-7.3.4 2.6 1 4 3 7.3z" stroke="currentColor" strokeWidth={STROKE} strokeLinejoin="round" />
      <path d="M5 17h10" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" />
    </svg>
  );
}

// Velocidad de Recoleccion de Energia -- rayo + lineas de movimiento (distinto de
// EnergyGainIcon, que es el rayo solo).
export function EnergyGatheringIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M10.5 3L5.5 10.5h3.4L8 16l5.5-8H10l.5-5z" stroke="currentColor" strokeWidth={1.3} strokeLinejoin="round" />
      <path d="M15 5l1.8 1.8M15.5 9.5l1.8.4" stroke="currentColor" strokeWidth={1.1} strokeLinecap="round" opacity="0.6" />
    </svg>
  );
}

// Velocidad de Mineria -- piqueta inclinada (distinta del trozo de mineral en bruto que
// ya usa CategoryIcons.tsx para la categoria "Mineros").
export function MiningSpeedIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M4 8c2.8-3.2 7.8-4.6 11.3-2.6" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" />
      <path d="M8.5 7l-5.5 9" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" />
    </svg>
  );
}

// Velocidad de Apertura de Cajas -- caja con la tapa saltando.
export function BoxOpenIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M4 10h12v6H4v-6z" stroke="currentColor" strokeWidth={STROKE} strokeLinejoin="round" />
      <path d="M4 10l-1-3.3L15 5l1 3.3" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 10V6.5" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" />
    </svg>
  );
}

// Efecto de Pocion de HP -- frasco rojo.
export function HpPotionIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M8.3 3h3.4v2.6l1.8 2.7c.6.9 1 2 1 3V15a2 2 0 01-2 2H7.5a2 2 0 01-2-2v-3.7c0-1 .3-2.1 1-3l1.8-2.7V3z" stroke="currentColor" strokeWidth={STROKE} strokeLinejoin="round" />
      <path d="M7 12.5h6" stroke="currentColor" strokeWidth={1.1} />
    </svg>
  );
}

// Efecto de Pocion de MP -- mismo frasco, tapa redondeada distinta para diferenciar a
// simple vista de HpPotionIcon.
export function MpPotionIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M8.3 3.3a1.7 1.7 0 013.4 0v2.3l1.8 2.7c.6.9 1 2 1 3V15a2 2 0 01-2 2H7.5a2 2 0 01-2-2v-3.7c0-1 .3-2.1 1-3l1.8-2.7V3.3z" stroke="currentColor" strokeWidth={STROKE} strokeLinejoin="round" />
      <path d="M7 12.5h6" stroke="currentColor" strokeWidth={1.1} />
    </svg>
  );
}

// Recuperacion de HP por Habilidad -- corazon con cruz.
export function SkillHpRecoveryIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M10 16.5s-6.3-3.8-6.3-8.3a3.7 3.7 0 016.3-2.6 3.7 3.7 0 016.3 2.6c0 4.5-6.3 8.3-6.3 8.3z" stroke="currentColor" strokeWidth={STROKE} strokeLinejoin="round" />
      <path d="M10 7.3v4M8 9.3h4" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" />
    </svg>
  );
}

// Exito de Entrenamiento en Soledad -- figura meditando.
export function SolitudeTrainingIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <circle cx="10" cy="5.3" r="1.8" stroke="currentColor" strokeWidth={STROKE} />
      <path d="M5 15.5c.5-3.5 2.5-5.5 5-5.5s4.5 2 5 5.5" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" />
      <path d="M6.5 12.3h7" stroke="currentColor" strokeWidth={1.1} strokeLinecap="round" />
    </svg>
  );
}

// Vigor Maximo -- bateria/resistencia.
export function MaxVigorIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <rect x="3" y="6.5" width="12.5" height="7" rx="1.3" stroke="currentColor" strokeWidth={STROKE} />
      <path d="M15.5 8.5h1.8v3h-1.8" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5.3 8.7h6.4" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" />
    </svg>
  );
}

// EXP de Orbe de Alma Magica -- orbe con destello.
export function SoulOrbExpIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <circle cx="10" cy="10.5" r="6" stroke="currentColor" strokeWidth={STROKE} />
      <path d="M10 2.3l.8 2.1 2.1.3-1.6 1.4.5 2.1-1.8-1.1-1.8 1.1.5-2.1-1.6-1.4 2.1-.3.8-2.1z" fill="currentColor" />
    </svg>
  );
}

// Regeneracion de PS (%, cada 10s) -- corazon con flecha ascendente.
function HpRegenIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M10 16.2s-5.8-3.5-5.8-7.6a3.4 3.4 0 015.8-2.4 3.4 3.4 0 015.8 2.4c0 4.1-5.8 7.6-5.8 7.6z" stroke="currentColor" strokeWidth={STROKE} strokeLinejoin="round" />
      <path d="M10 11.5V7M8 9l2-2 2 2" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Regeneracion de PM (%, cada 10s) -- misma gota lisa de MpIcon + flecha ascendente.
function MpRegenIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M10 2.8c2.6 3.3 4.2 6 4.2 8.2a4.2 4.2 0 11-8.4 0c0-2.2 1.6-4.9 4.2-8.2z" stroke="currentColor" strokeWidth={STROKE} strokeLinejoin="round" />
      <path d="M10 14v-3.5M8.3 12l1.7-1.7 1.7 1.7" stroke="currentColor" strokeWidth={1.1} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Aceleracion de Tiempo de Excavacion -- pala/pico + reloj de arena (3er tipo de
// velocidad, distinto de Mineria/Recoleccion).
function ExcavationIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M4 16l6-9" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" />
      <path d="M8.3 8.6a2.4 2.4 0 013.4-3.4l2 2a2.4 2.4 0 01-3.4 3.4z" stroke="currentColor" strokeWidth={1.2} strokeLinejoin="round" />
      <path d="M13.5 12.5h3v2.2l-1.5 1.3-1.5-1.3v-2.2z" stroke="currentColor" strokeWidth={1} strokeLinejoin="round" />
    </svg>
  );
}

// Reduccion de Reactivacion de Agua Divina -- frasco + reloj de arena.
function HolyWaterCooldownIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M8.3 3h3.4v2.6l1.8 2.7c.6.9 1 2 1 3V15a2 2 0 01-2 2H7.5a2 2 0 01-2-2v-3.7c0-1 .3-2.1 1-3l1.8-2.7V3z" stroke="currentColor" strokeWidth={STROKE} strokeLinejoin="round" />
      <path d="M13.8 13.2h2.8v2l-1.4 1.2-1.4-1.2v-2z" stroke="currentColor" strokeWidth={1} strokeLinejoin="round" />
    </svg>
  );
}

// Exito de Mejora de Equipo (Raro/Legendario) -- escudo con un destello, el grado se
// distingue por el texto (Raro/Legendario), no por el icono.
function EquipmentEnhanceIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <path d="M10 2.3l6 2.2v4.6c0 4-2.5 7.2-6 8.6-3.5-1.4-6-4.6-6-8.6V4.5l6-2.2z" stroke="currentColor" strokeWidth={STROKE} strokeLinejoin="round" />
      <path d="M10 7l1 2 2 .3-1.5 1.4.4 2-1.9-1-1.9 1 .4-2-1.5-1.4 2-.3 1-2z" stroke="currentColor" strokeWidth={1} strokeLinejoin="round" />
    </svg>
  );
}

// Exito de Mejora de Artefacto de Dragon (Raro/Legendario) -- cabeza de dragon simple en
// un medallon, distinta del escudo de EquipmentEnhanceIcon.
function DragonArtifactEnhanceIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className}>
      <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth={STROKE} />
      <path d="M6.5 11.5c0-2.8 1.6-5 3.5-5s3.5 2.2 3.5 5" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" />
      <path d="M7.3 9.3L6 8M12.7 9.3L14 8" stroke="currentColor" strokeWidth={1} strokeLinecap="round" />
      <circle cx="8.6" cy="10.5" r="0.6" fill="currentColor" />
      <circle cx="11.4" cy="10.5" r="0.6" fill="currentColor" />
    </svg>
  );
}

export const FARMING_STAT_ICON: Record<string, React.ComponentType<IconProps>> = {
  huntingExpBoost: HuntingExpIcon,
  copperGainBoost: CopperGainIcon,
  energyGainBoost: EnergyGainIcon,
  darksteelGainBoost: DarksteelGainIcon,
  dropChanceBoost: DropChanceIcon,
  luckyDropChanceBoost: LuckyDropChanceIcon,
  gatheringBoost: GatheringIcon,
  energyGatheringBoost: EnergyGatheringIcon,
  miningBoost: MiningSpeedIcon,
  boxOpenTimeBoost: BoxOpenIcon,
  hpPotionEffectBoost: HpPotionIcon,
  mpPotionEffectBoost: MpPotionIcon,
  skillHpRecoveryBoost: SkillHpRecoveryIcon,
  solitudeTrainingBoost: SolitudeTrainingIcon,
  maxVigorBoost: MaxVigorIcon,
  soulOrbExpBoost: SoulOrbExpIcon,
  hpRegenBoost: HpRegenIcon,
  mpRegenBoost: MpRegenIcon,
  excavationBoost: ExcavationIcon,
  holyWaterCooldownReduction: HolyWaterCooldownIcon,
  equipmentEnhanceUncommonBoost: EquipmentEnhanceIcon,
  equipmentEnhanceRareBoost: EquipmentEnhanceIcon,
  equipmentEnhanceEpicBoost: EquipmentEnhanceIcon,
  equipmentEnhanceLegendaryBoost: EquipmentEnhanceIcon,
  equipmentEnhanceAllGradesBoost: EquipmentEnhanceIcon,
  dragonArtifactEnhanceUncommonBoost: DragonArtifactEnhanceIcon,
  dragonArtifactEnhanceRareBoost: DragonArtifactEnhanceIcon,
  dragonArtifactEnhanceEpicBoost: DragonArtifactEnhanceIcon,
  dragonArtifactEnhanceLegendaryBoost: DragonArtifactEnhanceIcon,
  dragonArtifactEnhanceAllGradesBoost: DragonArtifactEnhanceIcon,
};
