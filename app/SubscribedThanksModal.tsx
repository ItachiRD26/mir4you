"use client";

import { Check, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Link, useRouter } from "@/i18n/navigation";

// Aparece una sola vez, justo cuando /cuenta termina de acreditar un pago recien hecho
// (ver reconcileNowPaymentsReturn en ./[locale]/(dashboard)/cuenta/actions.ts -- el
// "show" que llega por prop ya viene resuelto server-side, esto solo decide CUANDO
// cerrarse). Pedido explicito del dueño, dic 2026: "una modal de gracias por
// suscribirte". Es el unico lugar de toda la pagina de Cuenta que se queda con el
// glow-drop-accent fuerte a proposito -- un modal de confirmacion que aparece una vez es
// exactamente el "momento de bandera" que ese efecto esta pensado para marcar (ver
// PlanCard.tsx, que es el lugar de donde se LE SACO ese mismo glow).
export default function SubscribedThanksModal({ show }: { show: boolean }) {
  const t = useTranslations("Cuenta");
  const router = useRouter();
  const [open, setOpen] = useState(show);

  // Bug real reportado por el dueño (dic 2026): la cuenta ya tenia la suscripcion activa
  // (confirmado en /cuenta) pero las paginas de busqueda seguian mostrando "Needs
  // Premium" -- el layout del dashboard (DashboardShell/SubscriptionProvider) solo
  // resuelve el booleano "subscribed" una vez por navegacion, y Next cachea ese segmento
  // del lado del cliente entre links internos. router.refresh() invalida esa cache justo
  // en el momento en que esta modal aparece, asi la PRIMERA vez que el usuario navega a
  // otra seccion del dashboard despues de pagar ya trae el estado fresco, sin tener que
  // recargar la pestaña a mano.
  useEffect(() => {
    if (show) router.refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 px-4 py-8"
      onClick={() => setOpen(false)}
    >
      <div
        className="panel-angular-md glow-drop-accent relative w-full max-w-sm border border-accent bg-surface p-7 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close"
          className="absolute right-4 top-4 rounded-full border border-line p-1 text-text-dim transition hover:border-accent hover:text-accent"
        >
          <X className="h-3.5 w-3.5" />
        </button>
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-accent bg-accent-soft text-accent">
          <Check className="h-6 w-6" strokeWidth={2.5} />
        </div>
        <h2 className="mt-4 font-headline text-xl tracking-tight text-text">{t("thanksTitle")}</h2>
        <p className="mt-2 text-sm text-text-dim">{t("thanksBody")}</p>
        <Link
          href="/dashboard"
          className="glow-cta mt-6 flex w-full items-center justify-center rounded-full border border-accent bg-accent-soft px-5 py-2.5 text-sm font-semibold text-accent transition hover:bg-accent hover:text-accent-ink"
        >
          {t("thanksCta")}
        </Link>
      </div>
    </div>
  );
}
