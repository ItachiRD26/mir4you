"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import PlanCard from "@/app/PlanCard";
import { subscribeAction } from "@/app/[locale]/(dashboard)/cuenta/actions";

// Mismo plan unico que Cuenta/page.tsx (1 dic 2026, solo mensual, $2.99 desde el mismo
// dia), pero en un modal --
// para que suscribirse desde el dashboard no obligue a navegar a otra pagina. Ambos lados
// llaman al mismo subscribeAction (Server Action, ver cuenta/actions.ts), asi que el flujo
// real (crear la invoice de NOWPayments y redirigir) es identico desde cualquiera de los
// dos lugares.
export default function SubscribeModal({
  locale,
  label,
  triggerClassName,
  showReferralField = false,
}: {
  locale: string;
  label: string;
  triggerClassName?: string;
  // true solo cuando el usuario todavia NO tiene un referido vinculado (ver
  // linkReferralIfMissing en cuenta/actions.ts) -- mismo campo opcional que Cuenta/page.tsx,
  // para no dejarlo sin la posibilidad de cargar un codigo solo por suscribirse desde el
  // modal del dashboard en vez de la pagina de Cuenta.
  showReferralField?: boolean;
}) {
  const t = useTranslations("Cuenta");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={triggerClassName}>
        {label}
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 px-4 py-8"
          onClick={() => setOpen(false)}
        >
          <div
            className="panel-angular-md w-full max-w-sm border border-line bg-surface p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-headline text-xl tracking-tight text-text">{t("plansTitle")}</h2>
                <p className="mt-1 text-sm text-text-dim">{t("plansSubtitle")}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="shrink-0 rounded-full border border-line px-2.5 py-1 text-sm text-text-dim transition hover:border-accent hover:text-accent"
              >
                ✕
              </button>
            </div>

            <div className="mt-6">
              <PlanCard
                cta={
                  <form action={subscribeAction}>
                    <input type="hidden" name="plan" value="monthly" />
                    <input type="hidden" name="locale" value={locale} />
                    {showReferralField && (
                      <label className="mt-4 flex flex-col gap-1.5 text-sm">
                        <span className="text-text-dim">{t("applyReferralLabel")}</span>
                        <input
                          name="referralCode"
                          placeholder={t("applyReferralPlaceholder")}
                          className="rounded-lg border border-line bg-bg px-3 py-2 uppercase text-text outline-none focus:border-accent placeholder:normal-case"
                        />
                        <span className="text-xs text-text-dim">{t("applyReferralHint")}</span>
                      </label>
                    )}
                    <button
                      type="submit"
                      className="glow-cta mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-accent bg-accent-soft px-4 py-2.5 text-sm font-semibold text-accent transition hover:bg-accent hover:text-accent-ink"
                    >
                      {t("monthlyCta")}
                    </button>
                  </form>
                }
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
