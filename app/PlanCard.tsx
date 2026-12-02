import { useTranslations } from "next-intl";

// Tarjeta del plan mensual -- vivia triplicada (Cuenta, SubscribeModal, landing), cada
// copia con su propio border-accent + bg-accent-soft + glow-drop-accent + texto con
// text-glow-legendary. Consolidada aca y des-escalada (dic 2026, pedido explicito del
// dueño: "el amarillo que tiene destaca demasiado respecto a la website") -- el resto del
// sitio usa border-line/bg-surface para TODAS sus tarjetas, esta era la unica excepcion
// con glow propio ademas del boton. El acento ahora vive solo en el precio y en el boton
// (que ya tiene su glow-cta, coherente con el resto de los CTAs primarios del sitio) en
// vez de en la tarjeta entera -- mismo criterio de "gastar el dramatismo en un solo lugar"
// que ya usa scene-depth en globals.css.
export default function PlanCard({ cta }: { cta?: React.ReactNode }) {
  const t = useTranslations("Cuenta");
  return (
    <div className="panel-angular-sm flex h-full flex-col border border-line bg-surface px-6 py-6">
      <h3 className="font-headline text-lg tracking-tight text-text">{t("monthlyName")}</h3>
      <p className="mt-1 text-sm text-text-dim">{t("monthlyTagline")}</p>

      <div className="mt-5 flex items-baseline gap-1">
        <span className="font-data text-3xl text-legendary tabular">{t("monthlyPrice")}</span>
        <span className="text-sm text-text-dim">{t("monthlyPeriod")}</span>
      </div>
      <ul className="mt-5 flex flex-1 flex-col gap-2 text-sm text-text-dim">
        <li className="flex items-center gap-2">
          <span className="h-1 w-1 shrink-0 rounded-full bg-accent" />
          {t("monthlyFeature1")}
        </li>
        <li className="flex items-center gap-2">
          <span className="h-1 w-1 shrink-0 rounded-full bg-accent" />
          {t("monthlyFeature2")}
        </li>
        <li className="flex items-center gap-2">
          <span className="h-1 w-1 shrink-0 rounded-full bg-accent" />
          {t("monthlyFeature3")}
        </li>
      </ul>

      {cta}
    </div>
  );
}
