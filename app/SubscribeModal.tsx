"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { subscribeAction } from "@/app/[locale]/(dashboard)/cuenta/actions";

const TIERS = [
  { key: "weekly", badge: null as "mostChosen" | "bestValue" | null },
  { key: "monthly", badge: "mostChosen" as const },
  { key: "annual", badge: "bestValue" as const },
];

// Mismas 3 tarjetas que Cuenta/page.tsx, pero en un modal -- para que suscribirse desde
// el dashboard no obligue a navegar a otra pagina. Ambos lados llaman al mismo
// subscribeAction (Server Action, ver cuenta/actions.ts), asi que el flujo real (crear
// la invoice de NOWPayments y redirigir) es identico desde cualquiera de los dos lugares.
export default function SubscribeModal({
  locale,
  label,
  triggerClassName,
}: {
  locale: string;
  label: string;
  triggerClassName?: string;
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
            className="panel-angular-md w-full max-w-3xl border border-line bg-surface p-6 sm:p-8"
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

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {TIERS.map(({ key, badge }) => {
                const highlighted = badge !== null;
                return (
                  <div key={key} className="relative">
                    {badge && (
                      <span className="glow-cta absolute -top-3 left-6 z-10 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-ink">
                        {t(`plan${badge === "mostChosen" ? "MostChosen" : "BestValue"}`)}
                      </span>
                    )}
                    <div
                      className={`panel-angular-sm flex h-full flex-col border px-5 py-5 ${
                        highlighted ? "border-accent bg-accent-soft glow-drop-accent" : "border-line bg-bg"
                      }`}
                    >
                      <h3 className="font-headline text-lg tracking-tight text-text">{t(`${key}Name`)}</h3>
                      <p className="mt-1 text-sm text-text-dim">{t(`${key}Tagline`)}</p>

                      <div className="mt-4 flex items-baseline gap-1">
                        <span className="text-glow-legendary font-data text-2xl text-legendary tabular">
                          {t(`${key}Price`)}
                        </span>
                        <span className="text-sm text-text-dim">{t(`${key}Period`)}</span>
                      </div>
                      {key === "annual" && <p className="mt-1 text-xs text-text-dim">{t("annualNote")}</p>}

                      <ul className="mt-4 flex flex-1 flex-col gap-1.5 text-sm text-text-dim">
                        <li className="flex items-center gap-2">
                          <span className="h-1 w-1 shrink-0 rounded-full bg-accent" />
                          {t(`${key}Feature1`)}
                        </li>
                        <li className="flex items-center gap-2">
                          <span className="h-1 w-1 shrink-0 rounded-full bg-accent" />
                          {t(`${key}Feature2`)}
                        </li>
                        <li className="flex items-center gap-2">
                          <span className="h-1 w-1 shrink-0 rounded-full bg-accent" />
                          {t(`${key}Feature3`)}
                        </li>
                      </ul>

                      <form action={subscribeAction}>
                        <input type="hidden" name="plan" value={key} />
                        <input type="hidden" name="locale" value={locale} />
                        <button
                          type="submit"
                          className="glow-cta mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-accent bg-accent-soft px-4 py-2.5 text-sm font-semibold text-accent transition hover:bg-accent hover:text-accent-ink"
                        >
                          {t(`${key}Cta`)}
                        </button>
                      </form>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
