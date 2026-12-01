"use client";

import { signInWithEmailAndPassword } from "firebase/auth";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useRouter as useNextRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Link } from "@/i18n/navigation";
import { clientAuth } from "@/lib/firebase/client";
import Turnstile from "@/app/Turnstile";
import GoogleSignInButton from "@/app/GoogleSignInButton";

function LoginForm() {
  const t = useTranslations("Login");
  const locale = useLocale();
  // useRouter de next/navigation (no el de i18n/navigation): "next" ya viene con el
  // prefijo de locale resuelto desde proxy.ts (ej. "/es/dashboard"), asi que hay que
  // navegar ahi directo sin que next-intl le agregue el prefijo de nuevo.
  const router = useNextRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const captchaRes = await fetch("/api/auth/verify-captcha", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ captchaToken }),
      });
      if (!captchaRes.ok) {
        setError(t("errorCaptcha"));
        return;
      }

      const credential = await signInWithEmailAndPassword(clientAuth, email, password);
      const idToken = await credential.user.getIdToken();

      const sessionRes = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });
      if (!sessionRes.ok) throw new Error("session failed");

      const next = searchParams.get("next");
      router.push(next && !next.includes("/login") ? next : "/dashboard");
      router.refresh();
    } catch {
      // signInWithEmailAndPassword tira un FirebaseError crudo para credenciales
      // invalidas -- nunca se lo mostramos al usuario tal cual, siempre el mensaje
      // traducido generico (no conviene distinguir "email no existe" de "password
      // incorrecta" por seguridad, asi no se puede enumerar que emails estan registrados).
      setError(t("errorInvalid"));
    } finally {
      setLoading(false);
    }
  }

  const next = searchParams.get("next");
  const googleRedirectTo = next && !next.includes("/login") ? next : "/dashboard";

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden px-5 py-10 scene-depth">
      {/* Watermark muy tenue del escudo-dragon detras de la tarjeta -- mismo tratamiento
          que el hero de la landing, para que el logo nuevo tenga presencia aqui tambien
          sin competir con el formulario. */}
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

        <div className="mt-6 flex justify-center">
          <GoogleSignInButton
            label={t("googleButton")}
            redirectTo={googleRedirectTo}
            onError={() => setError(t("errorGoogle"))}
            locale={locale}
          />
        </div>

        <div className="my-5 flex items-center gap-3 text-xs text-text-dim">
          <span className="h-px flex-1 bg-line" />
          {t("orDivider")}
          <span className="h-px flex-1 bg-line" />
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
            <span className="flex items-center justify-between text-text-dim">
              {t("password")}
              <Link href="/forgot-password" className="text-xs text-accent hover:underline">
                {t("forgotPasswordLink")}
              </Link>
            </span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-lg border border-line bg-bg px-3 py-2 text-text outline-none focus:border-accent"
            />
          </label>

          <Turnstile onVerify={setCaptchaToken} />

          {error && <p className="text-sm text-new">{error}</p>}

          <button
            type="submit"
            disabled={loading || (!!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && !captchaToken)}
            className="glow-cta mt-2 rounded-full border border-accent bg-accent-soft px-5 py-2.5 text-sm font-medium text-accent transition hover:bg-accent hover:text-accent-ink disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
          >
            {loading ? t("submitting") : t("submit")}
          </button>
        </form>

        <p className="mt-5 text-sm text-text-dim">
          {t("noAccount")}{" "}
          <Link href="/register" className="text-accent hover:underline">
            {t("registerLink")}
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
