import { useTranslations } from "next-intl";

const SECTION_KEYS = Array.from({ length: 13 }, (_, i) => `section${i + 1}` as const);

export default function TermsPage() {
  const t = useTranslations("Terms");

  return (
    <div className="mx-auto max-w-3xl px-5 py-16">
      <h1 className="font-headline text-3xl tracking-tight text-text sm:text-4xl">{t("title")}</h1>
      <p className="mt-2 font-data text-xs text-text-dim">{t("lastUpdated")}</p>
      <p className="mt-6 text-sm leading-relaxed text-text-dim">{t("intro")}</p>

      <div className="mt-10 flex flex-col gap-8 border-t border-line pt-10">
        {SECTION_KEYS.map((key) => {
          const isRefundSection = key === "section4";
          return (
            <section
              key={key}
              className={isRefundSection ? "panel-angular-sm border border-accent bg-accent-soft px-5 py-5" : undefined}
            >
              <h2 className="font-headline text-lg tracking-tight text-text">{t(`${key}Title`)}</h2>
              <p className="mt-2 text-sm leading-relaxed text-text-dim">{t(`${key}Body`)}</p>
            </section>
          );
        })}
      </div>
    </div>
  );
}
