"use client";

import { useState } from "react";

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill={filled ? "currentColor" : "none"}>
      <path
        d="M8 1.5l1.9 4.2 4.6.5-3.4 3.2.9 4.6L8 11.8l-4 2.2.9-4.6-3.4-3.2 4.6-.5L8 1.5z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function FavoriteButton({
  listingSeq,
  transportID = 0,
  nftID = "",
  url,
  nivel,
  clase,
  servidor,
  precioUsd,
}: {
  listingSeq: string;
  transportID?: number;
  nftID?: string;
  url: string;
  nivel: number;
  clase: number;
  servidor: string;
  precioUsd: number;
}) {
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  async function toggle() {
    setLoading(true);
    try {
      if (saved) {
        await fetch("/api/favorites", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ listingSeq }),
        });
        setSaved(false);
      } else {
        await fetch("/api/favorites", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ listingSeq, transportID, nftID, url, nivel, clase, servidor, precioUsd }),
        });
        setSaved(true);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={loading}
      aria-label="favorite"
      aria-pressed={saved}
      className={`flex items-center justify-center rounded-full p-1 transition disabled:opacity-50 ${
        saved ? "text-cat-favoritos" : "text-text-dim hover:text-cat-favoritos"
      }`}
    >
      <StarIcon filled={saved} />
    </button>
  );
}
