import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getCurrentUser } from "@/lib/firebase/session";
import LocaleSwitcher from "@/app/LocaleSwitcher";
import Logo from "@/app/Logo";
import ThemeToggle from "@/app/ThemeToggle";

export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  const t = await getTranslations("Nav");
  // Si ya hay una sesion activa (cookie httpOnly leida server-side, sin round-trip al
  // cliente) no tiene sentido mostrarle "Iniciar sesion"/"Empezar" a alguien que ya tiene
  // cuenta -- pedido explicito del dueño, dic 2026: que el header de la landing lo mande
  // directo al dashboard en vez de por el flujo de login otra vez.
  const user = await getCurrentUser();

  return (
    <div className="flex min-h-screen w-full flex-col">
      <header className="border-b border-line">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-4">
          <Link href="/">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-7 text-sm text-text-dim md:flex">
            <a href="#features" className="transition hover:text-text">
              {t("features")}
            </a>
            <a href="#how-it-works" className="transition hover:text-text">
              {t("howItWorks")}
            </a>
            <a href="#pricing" className="transition hover:text-text">
              {t("pricing")}
            </a>
          </nav>
          <div className="flex items-center gap-4 text-sm">
            <LocaleSwitcher />
            <ThemeToggle />
            {user ? (
              <Link
                href="/dashboard"
                className="rounded-full bg-accent px-4 py-2 font-medium text-accent-ink transition hover:opacity-90"
              >
                {t("dashboard")}
              </Link>
            ) : (
              <>
                <Link href="/login" className="hidden text-text-dim transition hover:text-text sm:inline">
                  {t("login")}
                </Link>
                <Link
                  href="/register"
                  className="rounded-full bg-accent px-4 py-2 font-medium text-accent-ink transition hover:opacity-90"
                >
                  {t("getStarted")}
                </Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-line px-5 py-8 text-center text-xs text-text-dim">
        <p>{t("footer")}</p>
        <div className="mt-3 flex items-center justify-center gap-4">
          <Link href="/privacy" className="transition hover:text-text">
            {t("privacyLink")}
          </Link>
          <Link href="/terms" className="transition hover:text-text">
            {t("termsLink")}
          </Link>
        </div>
      </footer>
    </div>
  );
}
