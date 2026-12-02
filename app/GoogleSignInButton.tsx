"use client";

import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { useState } from "react";
import { clientAuth } from "@/lib/firebase/client";

const googleProvider = new GoogleAuthProvider();

export default function GoogleSignInButton({
  label,
  onError,
  onBeforeRedirect,
  redirectTo,
  locale,
  disabled,
}: {
  label: string;
  onError: (message: string) => void;
  onBeforeRedirect?: () => void;
  redirectTo: string;
  locale?: string;
  // Pedido del dueño, dic 2026: "que el usuario tenga que aceptarlos al crear una cuenta"
  // -- register/page.tsx lo usa para no dejar crear una cuenta por Google sin tildar el
  // checkbox de Terminos/Privacidad primero (login/page.tsx no lo pasa, ahi no hace falta).
  disabled?: boolean;
}) {
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    if (disabled) return;
    setLoading(true);
    try {
      const credential = await signInWithPopup(clientAuth, googleProvider);
      const idToken = await credential.user.getIdToken();

      const sessionRes = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken, locale }),
      });
      if (!sessionRes.ok) throw new Error("session failed");

      onBeforeRedirect?.();
      window.location.href = redirectTo;
    } catch (err) {
      // auth/popup-closed-by-user no es un error real, el usuario solo se arrepintio
      const code = (err as { code?: string })?.code;
      if (code !== "auth/popup-closed-by-user" && code !== "auth/cancelled-popup-request") {
        onError((err as Error).message ?? "unknown");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading || disabled}
      className="flex items-center justify-center gap-2.5 rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-medium text-text transition hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-50"
    >
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 01-1.8 2.72v2.26h2.9c1.7-1.57 2.7-3.88 2.7-6.62z"
        />
        <path
          fill="#34A853"
          d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.9-2.26c-.8.54-1.84.86-3.06.86-2.35 0-4.34-1.59-5.05-3.72H.95v2.33A9 9 0 009 18z"
        />
        <path
          fill="#FBBC05"
          d="M3.95 10.7a5.4 5.4 0 010-3.4V4.97H.95a9 9 0 000 8.06l3-2.33z"
        />
        <path
          fill="#EA4335"
          d="M9 3.58c1.32 0 2.51.46 3.44 1.35l2.58-2.58C13.46.9 11.43 0 9 0A9 9 0 00.95 4.97l3 2.33C4.66 5.17 6.65 3.58 9 3.58z"
        />
      </svg>
      {label}
    </button>
  );
}
