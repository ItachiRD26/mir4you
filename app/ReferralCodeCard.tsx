"use client";

import { useState } from "react";

// Hasta ahora el codigo de referido de un influencer solo se podia ver en la tabla interna
// del panel de admin -- si el dueño promovia a alguien, esa persona no tenia ninguna forma
// de entrar a su propia cuenta y encontrar su link para compartirlo. Esta tarjeta vive en
// Cuenta (ver cuenta/page.tsx), visible solo cuando role === "influencer".
export default function ReferralCodeCard({
  link,
  title,
  hint,
  copyLabel,
  copiedLabel,
}: {
  link: string;
  title: string;
  hint: string;
  copyLabel: string;
  copiedLabel: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API puede fallar (permiso denegado, contexto no seguro) -- no hay nada
      // mas que hacer salvo dejar el link visible como texto para que lo copien a mano.
    }
  }

  return (
    <section className="panel-angular-sm border border-line bg-surface px-6 py-6">
      <p className="text-sm text-text-dim">{title}</p>
      <p className="mt-1 text-xs text-text-dim">{hint}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <code className="truncate rounded-lg border border-line bg-bg px-3 py-2 font-mono text-xs text-text sm:text-sm">{link}</code>
        <button
          type="button"
          onClick={handleCopy}
          className="shrink-0 rounded-full border border-accent bg-accent-soft px-3 py-1.5 text-xs font-medium text-accent transition hover:bg-accent hover:text-accent-ink"
        >
          {copied ? copiedLabel : copyLabel}
        </button>
      </div>
    </section>
  );
}
