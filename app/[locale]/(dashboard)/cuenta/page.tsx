import { getLocale, getTranslations } from "next-intl/server";
import { isSubscriptionActive } from "@/lib/access";
import { getCurrentUser } from "@/lib/firebase/session";
import { usersCol, type UserDoc } from "@/lib/firebase/collections";
import AvatarPicker from "@/app/AvatarPicker";
import { subscribeAction } from "./actions";

// Precios confirmados por el dueño (2026-11-20): semanal $1.49, mensual $4.99, anual
// $39.99 (~33% menos que pagar mes a mes). Definidos en Cuenta.weeklyPrice/.monthlyPrice/
// .annualPrice/.annualNote en es.json/en.json/pt.json.
const TIERS = [
  { key: "weekly", badge: null as "mostChosen" | "bestValue" | null },
  { key: "monthly", badge: "mostChosen" as const },
  { key: "annual", badge: "bestValue" as const },
];

export default async function CuentaPage() {
  const user = await getCurrentUser();
  const userDoc = user ? ((await usersCol.doc(user.uid).get()).data() as UserDoc | undefined) : undefined;
  const t = await getTranslations("Cuenta");
  const locale = await getLocale();

  const isActive = isSubscriptionActive(userDoc);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 px-5 py-6 sm:py-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <section className="panel-angular-sm border border-line bg-surface px-6 py-6">
          <p className="text-sm text-text-dim">{t("email")}</p>
          <p className="mt-1 text-text">{userDoc?.email}</p>
        </section>

        <section className="panel-angular-sm border border-line bg-surface px-6 py-6">
          <p className="text-sm text-text-dim">{t("avatarLabel")}</p>
          <div className="mt-3">
            <AvatarPicker currentAvatarId={userDoc?.avatarId ?? null} />
          </div>
        </section>
      </div>

      <section className="panel-angular-sm border border-line bg-surface px-6 py-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-text-dim">{t("subscriptionStatus")}</p>
            <span
              className={`mt-2 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm ${
                isActive ? "border-positive bg-positive-soft text-positive" : "border-line bg-bg text-text-dim"
              }`}
            >
              {isActive ? t("active") : t("none")}
            </span>
            {!isActive && <p className="mt-2 text-xs text-text-dim">{t("needsSubscription")}</p>}
          </div>
        </div>
      </section>

      {/* Comparacion de planes -- mismo acceso en los tres, distinta cadencia de pago.
          Cada boton es un <form> con subscribeAction (Server Action, ver ./actions.ts):
          crea una invoice de NOWPayments y redirige al checkout alojado por ellos -- no
          hay UI de pago propia. */}
      <section>
        <h2 className="font-headline text-xl tracking-tight text-text">{t("plansTitle")}</h2>
        <p className="mt-1.5 max-w-xl text-sm text-text-dim">{t("plansSubtitle")}</p>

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
                  className={`panel-angular-sm flex h-full flex-col border px-6 py-6 ${
                    highlighted ? "border-accent bg-accent-soft glow-drop-accent" : "border-line bg-surface"
                  }`}
                >
                  <h3 className="font-headline text-lg tracking-tight text-text">{t(`${key}Name`)}</h3>
                  <p className="mt-1 text-sm text-text-dim">{t(`${key}Tagline`)}</p>

                  <div className="mt-5 flex items-baseline gap-1">
                    <span className="text-glow-legendary font-data text-3xl text-legendary tabular">{t(`${key}Price`)}</span>
                    <span className="text-sm text-text-dim">{t(`${key}Period`)}</span>
                  </div>
                  {key === "annual" && <p className="mt-1 text-xs text-text-dim">{t("annualNote")}</p>}

                  <ul className="mt-5 flex flex-1 flex-col gap-2 text-sm text-text-dim">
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
                      className="glow-cta mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-accent bg-accent-soft px-5 py-3 text-sm font-semibold text-accent transition hover:bg-accent hover:text-accent-ink"
                    >
                      {t(`${key}Cta`)}
                    </button>
                  </form>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
