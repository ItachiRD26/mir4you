// Iconos de categoria para la landing (seccion "Seis formas de buscar") -- reemplazan los
// PNG brillosos rojo-3D que habia en public/features-icons/*.png (clipart generico, choca
// con la nueva paleta jade/oro). Nuevos: marca geometrica tipo sello/chop stamp (cuadrado
// con esquinas cortadas, como un sello de cera o un token de jade) + un glifo simple adentro
// por categoria. SOLO para landing -- CategoryIcons.tsx (nav del dashboard) no se toca, es
// un sistema aparte y sigue funcionando igual.
//
// No confundir con los iconos funcionales de app/shared.tsx (LockIcon, CloseIcon, etc) --
// esos se restylaron en el lugar, estos son nuevos y exclusivos de esta pagina.

type IconProps = { className?: string };

const STROKE = 1.6;

// El marco de "sello" comun a los seis: cuadrado con las cuatro esquinas cortadas a 45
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

export function GeneralSealIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className}>
      <SealFrame>
        <path
          d="M10 13h7M19 13h3M10 16h3M15 16h7M10 19h5M17 19h5"
          stroke="currentColor"
          strokeWidth={STROKE}
          strokeLinecap="round"
        />
      </SealFrame>
    </svg>
  );
}

export function PvpSealIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className}>
      <SealFrame>
        <path d="M10 10l12 12M22 10L10 22" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" />
        <circle cx="16" cy="16" r="2.1" fill="currentColor" />
      </SealFrame>
    </svg>
  );
}

export function MinersSealIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className}>
      <SealFrame>
        <path
          d="M16 9l5.2 4.2-2.1 7.8h-6.2l-2.1-7.8L16 9z"
          stroke="currentColor"
          strokeWidth={STROKE}
          strokeLinejoin="round"
        />
        <path d="M16 9v4.6" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" />
      </SealFrame>
    </svg>
  );
}

export function LegendarySealIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className}>
      <SealFrame>
        <path
          d="M16 9.5l4.3 4.3L16 22.5l-4.3-8.7L16 9.5z"
          stroke="currentColor"
          strokeWidth={STROKE}
          strokeLinejoin="round"
        />
        <path d="M11.7 13.8h8.6" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" />
      </SealFrame>
    </svg>
  );
}

export function TicketsSealIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className}>
      <SealFrame>
        <path
          d="M10 13.5a2.2 2.2 0 000-4.3V9h12v.2a2.2 2.2 0 000 4.3v4.5a2.2 2.2 0 000 4.3v.2H10v-.2a2.2 2.2 0 000-4.3v-4.5z"
          stroke="currentColor"
          strokeWidth={STROKE}
          strokeLinejoin="round"
        />
        <path d="M16 11v10" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" strokeDasharray="0.1 3.4" />
      </SealFrame>
    </svg>
  );
}

export function FavoritesSealIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className}>
      <SealFrame>
        <path
          d="M16 9.5l1.9 4 4.4.5-3.3 3 .9 4.3-3.9-2.2-3.9 2.2.9-4.3-3.3-3 4.4-.5 1.9-4z"
          stroke="currentColor"
          strokeWidth={STROKE}
          strokeLinejoin="round"
        />
      </SealFrame>
    </svg>
  );
}
