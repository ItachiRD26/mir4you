import { getLocale, getTranslations } from "next-intl/server";
import { isSubscriptionActive } from "@/lib/access";
import { getCurrentUser } from "@/lib/firebase/session";
import { usersCol, type UserDoc } from "@/lib/firebase/collections";
import { SITE_URL } from "@/lib/siteUrl";
import { UserAvatar } from "@/app/shared";
import ReferralCodeCard from "@/app/ReferralCodeCard";
import { reconcileNowPaymentsReturn, subscribeAction } from "./actions";

export default async function CuentaPage({
  searchParams,
}: {
  searchParams: Promise<{ NP_id?: string }>;
}) {
  // El usuario vuelve aca con ?NP_id=... apenas termina el checkout de NOWPayments --
  // reconciliamos ANTES de leer userDoc para que si ya esta pagado, el estado de
  // suscripcion que se muestra abajo ya salga "Activa" en esta misma carga de pagina, sin
  // depender de que el webhook haya llegado (ver reconcileNowPaymentsReturn en
  // ./actions.ts). Se le pasa el uid de quien esta viendo la pagina AHORA -- si el order_id
  // del pago real pertenece a otra cuenta, no se acredita nada (ver el comentario de esa
  // funcion: evita que reusar/compartir este link le regale premium a quien no pago).
  const { NP_id: npId } = await searchParams;
  const user = await getCurrentUser();
  if (npId) {
    await reconcileNowPaymentsReturn(npId, user?.uid ?? null);
  }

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

        <section className="panel-angular-sm flex items-center gap-4 border border-line bg-surface px-6 py-6">
          <UserAvatar name={userDoc?.name ?? ""} seed={userDoc?.email ?? ""} size={48} />
          <div>
            <p className="text-sm text-text-dim">{t("avatarLabel")}</p>
            <p className="mt-1 text-text">{userDoc?.name || userDoc?.email}</p>
          </div>
        </section>
      </div>

      {userDoc?.role === "influencer" && userDoc.referralCode && (
        <ReferralCodeCard
          link={`${SITE_URL}/register?ref=${userDoc.referralCode}`}
          title={t("referralTitle")}
          hint={t("referralHint")}
          copyLabel={t("referralCopy")}
          copiedLabel={t("referralCopied")}
        />
      )}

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

      {/* Un solo plan (1 dic 2026, pedido del dueño: menos friccion/riesgo que varios
          montos distintos contra NOWPayments) -- una sola tarjeta en vez de la grilla de
          comparacion que tenia sentido con 2-3 planes. El form es un <form> con
          subscribeAction (Server Action, ver ./actions.ts): crea una invoice de
          NOWPayments y redirige al checkout alojado por ellos -- no hay UI de pago propia. */}
      <section>
        <h2 className="font-headline text-xl tracking-tight text-text">{t("plansTitle")}</h2>
        <p className="mt-1.5 max-w-xl text-sm text-text-dim">{t("plansSubtitle")}</p>

        <div className="mt-6 max-w-sm">
          <div className="panel-angular-sm flex h-full flex-col border border-accent bg-accent-soft px-6 py-6 glow-drop-accent">
            <h3 className="font-headline text-lg tracking-tight text-text">{t("monthlyName")}</h3>
            <p className="mt-1 text-sm text-text-dim">{t("monthlyTagline")}</p>

            <div className="mt-5 flex items-baseline gap-1">
              <span className="text-glow-legendary font-data text-3xl text-legendary tabular">{t("monthlyPrice")}</span>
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

            <form action={subscribeAction}>
              <input type="hidden" name="plan" value="monthly" />
              <input type="hidden" name="locale" value={locale} />
              <button
                type="submit"
                className="glow-cta mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-accent bg-accent-soft px-5 py-3 text-sm font-semibold text-accent transition hover:bg-accent hover:text-accent-ink"
              >
                {t("monthlyCta")}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
