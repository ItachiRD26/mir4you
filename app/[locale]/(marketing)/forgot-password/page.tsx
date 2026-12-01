"use client";

import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useState } from "react";
import { Link } from "@/i18n/navigation";

export default function ForgotPasswordPage() {
  const t = useTranslations("ForgotPassword");
  const locale = useLocale();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      // El endpoint siempre responde ok:true exista o no el email (ver
      // app/api/auth/forgot-password/route.ts) -- no hay que distinguir el caso de red
      // caida del caso "no existe", mostramos el mismo mensaje de todas formas, igual que
      // login/page.tsx hace con las credenciales.
      await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, locale }),
      });
    } catch {
      // red caida -- se ignora, ver comentario de arriba.
    } finally {
      setSent(true);
      setLoading(false);
    }
  }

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
        <h1 className="font-headline text-3xl tracking-tight text-text">{t("title")}</h1>
        <p className="mt-2 text-sm text-text-dim">{t("subtitle")}</p>

        {sent ? (
          <p className="mt-6 text-sm text-text">{t("sentMessage")}</p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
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

            <button
              type="submit"
              disabled={loading}
              className="glow-cta mt-2 rounded-full border border-accent bg-accent-soft px-5 py-2.5 text-sm font-medium text-accent transition hover:bg-accent hover:text-accent-ink disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
            >
              {loading ? t("submitting") : t("submit")}
            </button>
          </form>
        )}

        <p className="mt-5 text-sm text-text-dim">
          <Link href="/login" className="text-accent hover:underline">
            {t("backToLogin")}
          </Link>
        </p>
      </div>
    </div>
  );
}
