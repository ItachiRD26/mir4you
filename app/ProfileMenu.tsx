"use client";

import { signOut } from "firebase/auth";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { clientAuth } from "@/lib/firebase/client";
import { getAvatarGradient } from "@/app/avatars";

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 10 10"
      fill="none"
      className={`transition-transform ${open ? "rotate-180" : ""}`}
    >
      <path d="M2 3.5L5 6.5L8 3.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function ProfileMenu({
  name,
  email,
  avatarId,
}: {
  name: string;
  email: string;
  avatarId: number | null;
}) {
  const t = useTranslations("ProfileMenu");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/session", { method: "DELETE" });
    await signOut(clientAuth).catch(() => {});
    router.push("/login");
    router.refresh();
  }

  const initial = (name || email || "?").trim().charAt(0).toUpperCase();

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full border border-line py-1 pl-1 pr-2.5 transition hover:border-accent"
      >
        <span
          className="flex h-7 w-7 items-center justify-center rounded-full font-display text-xs font-semibold text-white"
          style={{ background: getAvatarGradient(avatarId) }}
        >
          {initial}
        </span>
        <ChevronIcon open={open} />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-xl border border-line bg-surface shadow-lg">
          <div className="border-b border-line px-4 py-3">
            <p className="truncate text-sm text-text">{name || email}</p>
            {name && <p className="truncate text-xs text-text-dim">{email}</p>}
          </div>
          <nav className="flex flex-col py-1">
            <Link
              href="/cuenta"
              onClick={() => setOpen(false)}
              className="cursor-pointer px-4 py-2 text-sm text-text transition hover:bg-surface-hover active:bg-surface-hover"
            >
              {t("account")}
            </Link>
            <Link
              href="/cuenta"
              onClick={() => setOpen(false)}
              className="cursor-pointer px-4 py-2 text-sm text-text transition hover:bg-surface-hover active:bg-surface-hover"
            >
              {t("settings")}
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="cursor-pointer px-4 py-2 text-left text-sm text-epic transition hover:bg-surface-hover active:bg-surface-hover"
            >
              {t("logout")}
            </button>
          </nav>
        </div>
      )}
    </div>
  );
}
