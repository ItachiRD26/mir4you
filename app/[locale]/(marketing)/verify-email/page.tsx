"use client";

import { signInWithCustomToken } from "firebase/auth";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { clientAuth } from "@/lib/firebase/client";

type Status = "working" | "error";

// Pagina propia (en vez de la generica alojada por Firebase) a la que apunta el link del
// correo de verificacion -- ver handleCodeInApp:true en api/auth/register/route.ts y
// api/auth/resend-verification/route.ts. Aplica el oobCode server-side
// (api/auth/complete-verification/route.ts, que devuelve un custom token) y logea directo,
// sin pedirle la contraseña de nuevo -- pedido del dueño: "deberia de logear la cuenta una
// vez le den a verificar correo".
function VerifyEmailInner() {
  const t = useTranslations("VerifyEmail");
  const locale = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [oobCode] = useState(() => searchParams.get("oobCode"));
  // Arranca directo en "error" si no hay oobCode en la URL -- evita un setState sincronico
  // dentro del efecto de abajo solo para ese caso (el resto de los setStatus ahi adentro son
  // asincronicos, despues de un await, que es el patron que ESLint si permite).
  const [status, setStatus] = useState<Status>(oobCode ? "working" : "error");

  useEffect(() => {
    if (!oobCode) return;

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/auth/complete-verification", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ oobCode }),
        });
        const data = await res.json();
        if (!res.ok || typeof data?.customToken !== "string") throw new Error("verify failed");

        const credential = await signInWithCustomToken(clientAuth, data.customToken);
        const idToken = await credential.user.getIdToken();

        const sessionRes = await fetch("/api/auth/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken, locale }),
        });
        if (!sessionRes.ok) throw new Error("session failed");

        if (!cancelled) {
          router.push("/dashboard");
          router.refresh();
        }
      } catch {
        if (!cancelled) setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [oobCode, locale, router]);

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
      <div className="panel-angular-md glow-drop-accent w-full max-w-sm border border-line bg-surface px-7 py-9 text-center sm:px-9">
        {status === "working" ? (
          <>
            <h1 className="font-headline text-2xl tracking-tight text-text">{t("title")}</h1>
            <p className="mt-2 text-sm text-text-dim">{t("subtitle")}</p>
          </>
        ) : (
          <>
            <h1 className="font-headline text-2xl tracking-tight text-text">{t("errorTitle")}</h1>
            <p className="mt-2 text-sm text-text-dim">{t("errorBody")}</p>
            <Link
              href="/login"
              className="glow-cta mt-6 inline-flex rounded-full border border-accent bg-accent-soft px-5 py-2.5 text-sm font-medium text-accent transition hover:bg-accent hover:text-accent-ink"
            >
              {t("loginLink")}
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense>
      <VerifyEmailInner />
    </Suspense>
  );
}
