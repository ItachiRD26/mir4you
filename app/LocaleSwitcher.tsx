"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

const LABELS: Record<string, string> = { es: "ES", en: "EN", pt: "PT" };

export default function LocaleSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div className="flex items-center gap-1 rounded-full border border-line p-0.5 text-xs">
      {routing.locales.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => router.replace(pathname, { locale: l })}
          className={`cursor-pointer rounded-full px-2.5 py-1 transition ${
            l === locale ? "bg-accent-soft text-accent" : "text-text-dim hover:bg-surface-hover hover:text-text"
          }`}
        >
          {LABELS[l] ?? l}
        </button>
      ))}
    </div>
  );
}
