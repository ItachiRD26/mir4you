"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

function BellOutlineIcon({ className }: { className?: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 16 16" fill="none" className={className}>
      <path
        d="M8 1.5c-2 0-3.3 1.5-3.3 3.5v2.3c0 .5-.2 1-.6 1.4L3 10v.8h10V10l-1.1-1.3c-.4-.4-.6-.9-.6-1.4V5c0-2-1.3-3.5-3.3-3.5z"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path d="M6.5 13a1.5 1.5 0 003 0" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}

// Mapea el codigo de categoria (el mismo que usan jobCategory/SavedSearchDoc.category --
// ver lib/alerts.ts) a la clave de traduccion de "categories" abajo.
const CATEGORY_KEY: Record<string, string> = {
  pvp: "pvp",
  mineros: "mineros",
  legendarios: "legendarios",
  "materials-fabrication": "materialesFabricacion",
  "materials-growth": "materialesCrecimiento",
  equipment: "equipamiento",
  "magic-stones": "piedrasMagicas",
  sundry: "invocaciones",
  resources: "recursos",
};

interface AlertEntry {
  id: string;
  category: string;
  name: string;
  createdAt: number;
  lastCheckedAt: number | null;
}

export default function AlertasPage() {
  const t = useTranslations("Alertas");
  const [alerts, setAlerts] = useState<AlertEntry[] | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/alerts", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => setAlerts(data.alerts ?? []))
      .catch(() => setAlerts([]));
  }, []);

  async function remove(id: string) {
    setRemoving(id);
    try {
      await fetch(`/api/alerts/${id}`, { method: "DELETE" });
      setAlerts((prev) => (prev ? prev.filter((a) => a.id !== id) : prev));
    } finally {
      setRemoving(null);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-5 py-6 sm:py-8">
      <div>
        <h1 className="font-headline text-2xl tracking-tight text-text">{t("title")}</h1>
        <p className="mt-1.5 text-sm text-text-dim">{t("subtitle")}</p>
      </div>

      <section className="rounded-2xl border border-line bg-surface">
        {alerts === null ? (
          <div className="px-6 py-14 text-center text-sm text-text-dim">{t("loading")}</div>
        ) : alerts.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
            <BellOutlineIcon className="h-8 w-8 text-text-dim" />
            <p className="text-sm text-text-dim">{t("empty")}</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3 p-5">
            {alerts.map((a) => (
              <div
                key={a.id}
                className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-bg p-3.5 transition hover:border-accent/50 sm:flex-nowrap"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-text">{a.name}</p>
                  <p className="text-xs text-text-dim">
                    {t(`categories.${CATEGORY_KEY[a.category] ?? "otro"}`)}
                    {" · "}
                    {a.lastCheckedAt ? t("lastChecked", { date: new Date(a.lastCheckedAt).toLocaleDateString() }) : t("neverChecked")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => remove(a.id)}
                  disabled={removing === a.id}
                  className="shrink-0 rounded-lg border border-line px-3 py-1.5 text-xs text-text-dim transition hover:border-epic hover:text-epic disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {t("remove")}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
