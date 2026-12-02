"use client";

import { Suspense, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

// Mismo modal cubre dos casos (pedido del dueño, dic 2026):
//   1. Llega con ?ref=CODIGO (lo abrio el link de un afiliado, ver cuenta/page.tsx /
//      ReferralCodeCard) -- se le confirma el codigo y el 20% de descuento. Se muestra
//      SIEMPRE que haya codigo, sin recordar si ya lo cerro antes (es la razon real por la
//      que esta ahi, no un promo de paso).
//   2. Llega sin codigo -- "el tipico banner publicitario que ponen cuando hay ofertas o
//      algo nuevo" (pedido explicito): anuncia el programa de referidos a CUALQUIER
//      visitante nuevo. Este caso si se recuerda en localStorage para no repetirle el
//      mismo promo en cada visita.
const PROMO_DISMISSED_KEY = "mir4hunter:referral-promo-dismissed";

function ReferralWelcomeModalInner() {
  const searchParams = useSearchParams();
  const code = searchParams.get("ref")?.toUpperCase().trim() ?? "";
  const isReferred = !!code;

  const [dismissed, setDismissed] = useState(false);
  // Lazy initializer (no un efecto aparte) -- esta rama del componente SOLO se monta del
  // lado del cliente de entrada (useSearchParams obliga a Suspense, ver export default
  // abajo), asi que leer localStorage aca adentro no genera mismatch de hidratacion.
  const [showPromo] = useState(() => {
    if (isReferred) return false;
    try {
      return !localStorage.getItem(PROMO_DISMISSED_KEY);
    } catch {
      // localStorage puede fallar (ventana privada, storage bloqueado) -- en ese caso
      // simplemente no se muestra el promo generico, no rompe nada mas de la pagina.
      return false;
    }
  });
  const t = useTranslations("Landing");

  function close() {
    setDismissed(true);
    if (!isReferred) {
      try {
        localStorage.setItem(PROMO_DISMISSED_KEY, "1");
      } catch {
        // Ver comentario de arriba -- si falla, el promo puede volver a aparecer en la
        // proxima visita, no es grave.
      }
    }
  }

  if (dismissed || (!isReferred && !showPromo)) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 px-4 py-8"
      onClick={close}
    >
      <div
        className="panel-angular-md glow-drop-accent relative w-full max-w-sm overflow-hidden border border-dark-panel-line bg-dark-panel-bg"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Misma foto del hero (ver page.tsx) -- la ventana visual ya quedo elegida para
            toda la identidad, reusarla aca mantiene consistencia en vez de buscar otra. */}
        <div className="relative h-32 w-full">
          <Image
            src="/nueva-identidad.jpg"
            alt=""
            fill
            aria-hidden
            className="pointer-events-none select-none object-cover object-[center_60%]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-dark-panel-bg via-dark-panel-bg/30 to-transparent" />
        </div>
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute right-3 top-3 rounded-full border border-dark-panel-line bg-dark-panel-bg/80 px-2.5 py-1 text-sm text-dark-panel-text-dim transition hover:border-accent hover:text-accent"
        >
          ✕
        </button>

        <div className="px-7 py-6">
          <h2 className="font-headline text-xl tracking-tight text-dark-panel-text">
            {isReferred ? t("referralModalTitle") : t("promoModalTitle")}
          </h2>
          <p className="mt-2 text-sm text-dark-panel-text-dim">
            {isReferred ? t("referralModalBody") : t("promoModalBody")}
          </p>

          {isReferred && (
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-accent/40 bg-accent-soft px-3 py-2">
              <span className="text-xs text-dark-panel-text-dim">{t("referralModalCodeLabel")}</span>
              <code className="font-mono text-sm text-accent">{code}</code>
            </div>
          )}

          <Link
            href={isReferred ? `/register?ref=${code}` : "/register"}
            onClick={close}
            className="glow-cta mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-accent-ink transition hover:opacity-90"
          >
            {isReferred ? t("referralModalCta") : t("promoModalCta")}
          </Link>

          {!isReferred && (
            <button
              type="button"
              onClick={close}
              className="mt-3 w-full text-center text-xs text-dark-panel-text-dim underline-offset-2 hover:underline"
            >
              {t("promoModalDismiss")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ReferralWelcomeModal() {
  return (
    <Suspense fallback={null}>
      <ReferralWelcomeModalInner />
    </Suspense>
  );
}
