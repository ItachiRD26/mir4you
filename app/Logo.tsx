// Antes esto eran 2 PNG (uno por tema) -- el de modo oscuro se perdio despues de subirse
// y nunca se resubio, asi que el claro quedaba usandose tambien en dark. Despues paso a
// ser un SVG dibujado a mano. Ahora es una marca generada con IA (VidoGrid/nano-banana-pro,
// nov 2026 -- ver public/logo/mark-generated.png para el original 2048x2048, mark-256.png
// es el recorte usado aca) con la misma idea (moneda antigua estilo sello, jade + latron)
// pero con mas detalle del que da dibujar a mano en SVG. Es una imagen fija (no se adapta
// via CSS como el SVG viejo), pero el diseño ya esta pensado para fondo oscuro, que es el
// tema por defecto de este sitio -- si en algun momento hace falta una version para fondo
// claro, regenerar con el mismo prompt pero paleta clara (ver scripts borrados en el
// historial de este archivo para el prompt usado).
import Image from "next/image";

export default function Logo({ className }: { className?: string }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-2.5 ${className ?? ""}`}>
      <span className="relative h-9 w-9 shrink-0">
        <Image src="/logo/mark-256.png" alt="" fill unoptimized className="object-contain" priority />
      </span>
      <span className="flex items-baseline leading-none">
        <span className="font-headline text-xl font-semibold tracking-tight text-text">MIR4</span>
        {/* Rebrand nov 2026: MIR4YOU -> MIR4Hunter (nombre anterior no convencia al dueño).
            "HUNTER" en vez de "YOU" -- se pierde el juego de palabras viejo ("four"/"for"),
            pero encaja con lo que hace el sitio (cazar la mejor cuenta antes que nadie) y
            el dominio elegido, mir4hunter.com. Mismo peso/tracking que "MIR4". Solo
            tipografia, la imagen del logo no se toca. */}
        <span className="font-headline text-xl font-semibold tracking-tight text-legendary">HUNTER</span>
      </span>
    </span>
  );
}
