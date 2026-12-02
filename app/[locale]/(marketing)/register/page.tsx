"use client";

import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Link } from "@/i18n/navigation";
import Turnstile from "@/app/Turnstile";
import GoogleSignInButton from "@/app/GoogleSignInButton";

const KNOWN_ERROR_CODES = [
  "INVALID_EMAIL",
  "WEAK_PASSWORD",
  "TERMS_NOT_ACCEPTED",
  "CAPTCHA_FAILED",
  "EMAIL_ALREADY_EXISTS",
  "INVALID_REFERRAL_CODE",
  "UNKNOWN",
] as const;
type KnownErrorCode = (typeof KNOWN_ERROR_CODES)[number];

export default function RegisterPage() {
  const t = useTranslations("Register");
  const locale = useLocale();
  const searchParams = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // Prellenado desde el link del influencer (ej. mir4hunter.vercel.app/register?ref=TILTO)
  // -- el usuario tambien lo puede tipear/borrar a mano, es un campo normal, esto solo
  // ahorra el paso de copiar y pegar.
  const [referralCode, setReferralCode] = useState(() => searchParams.get("ref")?.toUpperCase() ?? "");
  const [captchaToken, setCaptchaToken] = useState("");
  // Pedido del dueño, dic 2026: "que el usuario tenga que aceptarlos al crear una cuenta"
  // -- gatea tanto el submit del formulario como el boton de Google de abajo (que ademas
  // revalida esto server-side, ver TERMS_NOT_ACCEPTED en api/auth/register/route.ts).
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  // Una cuenta nueva con email/password no puede iniciar sesion hasta confirmar el correo
  // (pedido del dueño, dic 2026: anti-bot -- ver el gate en api/auth/session/route.ts), asi
  // que ya no la logueamos sola apenas se crea: mostramos esta pantalla en su lugar. Google
  // sigue entrando directo (GoogleSignInButton abajo no pasa por este estado para nada).
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);
  const [resendState, setResendState] = useState<"idle" | "sending" | "sent">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          captchaToken,
          referralCode: referralCode.trim() || undefined,
          locale,
          acceptedTerms,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const code: KnownErrorCode = KNOWN_ERROR_CODES.includes(data.code) ? data.code : "UNKNOWN";
        throw new Error(t(`error.${code}`));
      }

      setRegisteredEmail(email);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("errorGeneric"));
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    if (!registeredEmail) return;
    setResendState("sending");
    try {
      // Siempre ok:true exista o no la cuenta/ya este verificada (ver
      // api/auth/resend-verification/route.ts) -- no hay nada que distinguir aca.
      await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: registeredEmail, locale }),
      });
    } catch {
      // red caida -- se ignora, mismo criterio que forgot-password/page.tsx.
    } finally {
      setResendState("sent");
    }
  }

  if (registeredEmail) {
    return (
      <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden px-5 py-10 scene-depth">
        <Image
          src="/logo/mark-generated.png"
          alt=""
          width={700}
          height={700}
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 select-none opacity-[0.05] blur-[1px]"
        />
        <div className="panel-angular-md glow-drop-accent w-full max-w-sm border border-line bg-surface px-7 py-9 sm:px-9">
          <h1 className="font-headline text-3xl tracking-tight text-text">{t("verifyTitle")}</h1>
          <p className="mt-2 text-sm text-text-dim">{t("verifySentMessage", { email: registeredEmail })}</p>

          <button
            type="button"
            onClick={handleResend}
            disabled={resendState === "sending"}
            className="mt-6 rounded-full border border-line px-4 py-2 text-sm text-text-dim transition hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-50"
          >
            {resendState === "sending" ? t("resendSending") : resendState === "sent" ? t("resendSent") : t("resendCta")}
          </button>

          <p className="mt-5 text-sm text-text-dim">
            <Link href="/login" className="text-accent hover:underline">
              {t("loginLink")}
            </Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden px-5 py-10 scene-depth">
      {/* Watermark muy tenue del escudo-dragon detras de la tarjeta -- mismo tratamiento
          que el login y el hero de la landing. */}
      <Image
        src="/logo/mark-generated.png"
        alt=""
        width={700}
        height={700}
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 select-none opacity-[0.05] blur-[1px]"
      />
      <div className="panel-angular-md glow-drop-accent w-full max-w-sm border border-line bg-surface px-7 py-9 sm:px-9">
        <h1 className="font-headline text-3xl tracking-tight text-text">{t("title")}</h1>
        <p className="mt-1 text-sm text-text-dim">{t("subtitle")}</p>

        <label className="mt-6 flex items-start gap-2.5 text-sm text-text-dim">
          <input
            type="checkbox"
            checked={acceptedTerms}
            onChange={(e) => setAcceptedTerms(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-accent"
          />
          <span>
            {t.rich("acceptTermsLabel", {
              terms: (chunks) => (
                <Link href="/terms" target="_blank" className="text-accent hover:underline">
                  {chunks}
                </Link>
              ),
              privacy: (chunks) => (
                <Link href="/privacy" target="_blank" className="text-accent hover:underline">
                  {chunks}
                </Link>
              ),
            })}
          </span>
        </label>

        <div className="mt-4 flex justify-center">
          <GoogleSignInButton
            label={t("googleButton")}
            redirectTo="/dashboard"
            onError={() => setError(t("errorGoogle"))}
            locale={locale}
            disabled={!acceptedTerms}
          />
        </div>

        <div className="my-5 flex items-center gap-3 text-xs text-text-dim">
          <span className="h-px flex-1 bg-line" />
          {t("orDivider")}
          <span className="h-px flex-1 bg-line" />
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-text-dim">{t("name")}</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-lg border border-line bg-bg px-3 py-2 text-text outline-none focus:border-accent"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-text-dim">{t("email")}</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-lg border border-line bg-bg px-3 py-2 text-text outline-none focus:border-accent"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-text-dim">{t("password")}</span>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-lg border border-line bg-bg px-3 py-2 text-text outline-none focus:border-accent"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-text-dim">
              {t("referralCode")} <span className="text-text-dim/60">({t("optional")})</span>
            </span>
            <input
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
              placeholder={t("referralCodePlaceholder")}
              className="rounded-lg border border-line bg-bg px-3 py-2 uppercase text-text outline-none focus:border-accent placeholder:normal-case"
            />
            <span className="text-xs text-text-dim">{t("referralCodeHint")}</span>
          </label>

          <Turnstile onVerify={setCaptchaToken} />

          {error && <p className="text-sm text-new">{error}</p>}

          <button
            type="submit"
            disabled={loading || !acceptedTerms || (!!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && !captchaToken)}
            className="glow-cta mt-2 rounded-full border border-accent bg-accent-soft px-5 py-2.5 text-sm font-medium text-accent transition hover:bg-accent hover:text-accent-ink disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
          >
            {loading ? t("submitting") : t("submit")}
          </button>
        </form>

        <p className="mt-5 text-sm text-text-dim">
          {t("haveAccount")}{" "}
          <Link href="/login" className="text-accent hover:underline">
            {t("loginLink")}
          </Link>
        </p>
      </div>
    </div>
  );
}
