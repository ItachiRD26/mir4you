import { useTranslations } from "next-intl";

export default function AlertasPage() {
  const t = useTranslations("Alertas");

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-5 py-6 sm:py-8">
      <p className="text-sm text-text-dim">{t("subtitle")}</p>
    </div>
  );
}
