import { getLocale, getTranslations } from "next-intl/server";
import { isSubscriptionActive } from "@/lib/access";
import { getCurrentUser } from "@/lib/firebase/session";
import { usersCol, type UserDoc } from "@/lib/firebase/collections";
import { SITE_URL } from "@/lib/siteUrl";
import { MIN_PAYOUT_USD } from "@/lib/pricing";
import { getPendingPayoutRequest, totalOwedForInfluencer } from "@/lib/referrals";
import { UserAvatar } from "@/app/shared";
import PlanCard from "@/app/PlanCard";
import ReferralCodeCard from "@/app/ReferralCodeCard";
import BecomeAffiliateButton from "@/app/BecomeAffiliateButton";
import PayoutRequestForm from "@/app/PayoutRequestForm";
import SubscribedThanksModal from "@/app/SubscribedThanksModal";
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
  // justSubscribed solo es true la PRIMERA vez que esta llamada puntual acredita el pago --
  // dispara el modal de agradecimiento, nunca en una visita posterior a la misma URL.
  const { NP_id: npId } = await searchParams;
  const user = await getCurrentUser();
  const justSubscribed = npId ? await reconcileNowPaymentsReturn(npId, user?.uid ?? null) : false;

  const userDoc = user ? ((await usersCol.doc(user.uid).get()).data() as UserDoc | undefined) : undefined;
  const t = await getTranslations("Cuenta");
  const locale = await getLocale();

  const isActive = isSubscriptionActive(userDoc);
  // Pedido del dueño, dic 2026: "que al entrar le muestre que su suscripcion esta
  // caducada para que no piense que fue que le robamos o algo" -- mismo criterio que
  // dashboard/page.tsx: distingue "nunca se suscribio" (none) de "tuvo una y vencio"
  // (expired, ver expireOverdueSubscriptions en lib/subscriptions.ts).
  const expired = !isActive && userDoc?.subscriptionStatus === "expired";
  const expiredDateLabel = userDoc?.subscriptionCurrentPeriodEnd
    ? userDoc.subscriptionCurrentPeriodEnd
        .toDate()
        .toLocaleDateString(locale === "en" ? "en-US" : locale === "pt" ? "pt-BR" : "es-ES")
    : null;

  // Solo se calculan si de verdad es afiliado -- evita dos lecturas extra a Firestore para
  // la mayoria de usuarios, que no tienen referralCode.
  const isAffiliate = !!userDoc?.referralCode;
  const owedUsd = isAffiliate && user ? await totalOwedForInfluencer(user.uid) : 0;
  const pendingPayout = isAffiliate && user ? await getPendingPayoutRequest(user.uid) : null;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 px-5 py-6 sm:py-8">
      <SubscribedThanksModal show={justSubscribed} />

      <div>
        <h1 className="font-headline text-2xl tracking-tight text-text">{t("title")}</h1>
        <p className="mt-1.5 text-sm text-text-dim">{t("subtitle")}</p>
      </div>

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

      {isAffiliate && userDoc?.referralCode ? (
        <>
          <ReferralCodeCard
            // Apunta a la landing (con ?ref=...), no directo a /register -- asi quien
            // todavia no conoce MIR4Hunter ve primero de que se trata (y el modal de
            // bienvenida con el % de descuento, ver ReferralWelcomeModal.tsx) en vez de
            // caer en frio sobre un formulario de alta.
            link={`${SITE_URL}/?ref=${userDoc.referralCode}`}
            title={t("referralTitle")}
            hint={t("referralHint")}
            copyLabel={t("referralCopy")}
            copiedLabel={t("referralCopied")}
          />

          {/* Reemplaza el flujo viejo de "nos vamos a poner en contacto para coordinar el
              pago" -- el afiliado pide el pago el mismo (si llego al minimo de
              MIN_PAYOUT_USD) y el dueño lo revisa/aprueba desde /admin, con un SLA de
              24-48hs (pedido del dueño: "en vez de 100% automatico que estos pagos vayan al
              panel admin para revision"). */}
          <section className="panel-angular-sm border border-line bg-surface px-6 py-6">
            <p className="text-sm text-text-dim">{t("payoutOwedTitle")}</p>
            <p className="mt-1 text-2xl font-semibold text-accent">${owedUsd.toFixed(2)}</p>
            <p className="mt-1 text-xs text-text-dim">{t("payoutOwedHint")}</p>

            {pendingPayout ? (
              <p className="mt-4 text-sm text-text">
                {t("payoutPendingNotice", { amount: pendingPayout.amountUsd.toFixed(2) })}
              </p>
            ) : owedUsd >= MIN_PAYOUT_USD ? (
              <>
                <PayoutRequestForm
                  locale={locale}
                  owedUsd={owedUsd}
                  labels={{
                    methodLabel: t("payoutMethodLabel"),
                    methodUsdtBsc: t("payoutMethodUsdtBsc"),
                    methodWemix: t("payoutMethodWemix"),
                    methodBinanceId: t("payoutMethodBinanceId"),
                    destinationLabel: t("payoutDestinationLabel"),
                    submitCta: t("payoutSubmitCta"),
                    pending: t("payoutPending"),
                    errorFallback: t("payoutErrorFallback"),
                  }}
                />
                <p className="mt-3 text-xs text-text-dim">{t("payoutSlaHint")}</p>
              </>
            ) : (
              <p className="mt-3 text-xs text-text-dim">{t("payoutMinNotice")}</p>
            )}
          </section>
        </>
      ) : (
        <section className="panel-angular-sm border border-line bg-surface px-6 py-6">
          <p className="text-sm text-text-dim">{t("becomeAffiliateTitle")}</p>
          <p className="mt-1.5 max-w-xl text-sm text-text-dim">{t("becomeAffiliateBody")}</p>
          <BecomeAffiliateButton
            locale={locale}
            cta={t("becomeAffiliateCta")}
            pending={t("payoutPending")}
            errorFallback={t("payoutErrorFallback")}
          />
        </section>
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
              {isActive ? t("active") : expired ? t("expiredLabel") : t("none")}
            </span>
            {!isActive && (
              <p className="mt-2 text-xs text-text-dim">
                {expired ? t("expiredHint", { date: expiredDateLabel ?? "" }) : t("needsSubscription")}
              </p>
            )}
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
          <PlanCard
            cta={
              <form action={subscribeAction}>
                <input type="hidden" name="plan" value="monthly" />
                <input type="hidden" name="locale" value={locale} />
                {/* Antes el codigo de referido SOLO se podia cargar en el registro -- si
                    no lo tenias a mano en ese momento, quedabas sin vincular para siempre
                    (pedido del dueño, dic 2026: "eso es clave tambien"). Se muestra solo
                    si todavia no tenes un referido vinculado (ver linkReferralIfMissing en
                    ./actions.ts, que de cualquier forma no pisa uno ya existente). */}
                {!userDoc?.referredByUid && (
                  <label className="mt-5 flex flex-col gap-1.5 text-sm">
                    <span className="text-text-dim">{t("applyReferralLabel")}</span>
                    <input
                      name="referralCode"
                      placeholder={t("applyReferralPlaceholder")}
                      className="rounded-lg border border-line bg-bg px-3 py-2 uppercase text-text outline-none focus:border-accent placeholder:normal-case"
                    />
                    <span className="text-xs text-text-dim">{t("applyReferralHint")}</span>
                  </label>
                )}
                <button
                  type="submit"
                  className="glow-cta mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-accent bg-accent-soft px-5 py-3 text-sm font-semibold text-accent transition hover:bg-accent hover:text-accent-ink"
                >
                  {t("monthlyCta")}
                </button>
              </form>
            }
          />
        </div>
      </section>
    </div>
  );
}
