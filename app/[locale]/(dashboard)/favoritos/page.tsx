"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { AccountAvatar, CLASS_LABELS, ExternalLinkIcon } from "@/app/shared";

function StarOutlineIcon({ className }: { className?: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 16 16" fill="none" className={className}>
      <path
        d="M8 1.5l1.9 4.2 4.6.5-3.4 3.2.9 4.6L8 11.8l-4 2.2.9-4.6-3.4-3.2 4.6-.5L8 1.5z"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface FavoriteEntry {
  listingSeq: string;
  url: string;
  nivel: number;
  clase: number;
  servidor: string;
  precioUsd: number;
  createdAt: number;
}

export default function FavoritosPage() {
  const t = useTranslations("Favoritos");
  const [favorites, setFavorites] = useState<FavoriteEntry[] | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/favorites", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => setFavorites(data.favorites ?? []))
      .catch(() => setFavorites([]));
  }, []);

  async function remove(listingSeq: string) {
    setRemoving(listingSeq);
    try {
      await fetch("/api/favorites", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingSeq }),
      });
      setFavorites((prev) => (prev ? prev.filter((f) => f.listingSeq !== listingSeq) : prev));
    } finally {
      setRemoving(null);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-5 py-6 sm:py-8">
      <section className="rounded-2xl border border-line bg-surface">
        {favorites === null ? (
          <div className="px-6 py-14 text-center text-sm text-text-dim">{t("loading")}</div>
        ) : favorites.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
            <StarOutlineIcon className="h-8 w-8 text-text-dim" />
            <p className="text-sm text-text-dim">{t("empty")}</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3 p-5">
            {favorites.map((f) => (
              <div
                key={f.listingSeq}
                className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-bg p-3.5 transition hover:border-accent/50 sm:flex-nowrap"
              >
                <AccountAvatar clase={f.clase} size={52} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-text">
                    {t("levelAbbrev")} {f.nivel} · {CLASS_LABELS[f.clase] ?? f.clase}
                  </p>
                  <p className="text-xs text-text-dim">{f.servidor || "—"}</p>
                </div>
                <p className="shrink-0 font-data text-lg text-accent tabular">${f.precioUsd.toFixed(2)}</p>
                <div className="flex shrink-0 items-center gap-2">
                  <a
                    href={f.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 rounded-lg border border-accent bg-accent-soft px-3 py-1.5 text-xs font-medium text-accent transition hover:bg-accent hover:text-accent-ink"
                  >
                    {t("view")}
                    <ExternalLinkIcon />
                  </a>
                  <button
                    type="button"
                    onClick={() => remove(f.listingSeq)}
                    disabled={removing === f.listingSeq}
                    className="rounded-lg border border-line px-3 py-1.5 text-xs text-text-dim transition hover:border-epic hover:text-epic disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {t("remove")}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
