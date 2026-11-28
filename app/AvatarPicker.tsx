"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { AVATAR_OPTIONS } from "@/app/avatars";

export default function AvatarPicker({ currentAvatarId }: { currentAvatarId: number | null }) {
  const router = useRouter();
  const [selected, setSelected] = useState(currentAvatarId);
  const [saving, setSaving] = useState(false);

  async function handleSelect(avatarId: number) {
    if (avatarId === selected || saving) return;
    setSaving(true);
    try {
      const res = await fetch("/api/account/avatar", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatarId }),
      });
      if (res.ok) {
        setSelected(avatarId);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-wrap gap-3">
      {AVATAR_OPTIONS.map((option) => (
        <button
          key={option.id}
          type="button"
          disabled={saving}
          onClick={() => handleSelect(option.id)}
          className={`h-12 w-12 rounded-full ring-2 transition disabled:opacity-60 ${
            selected === option.id ? "ring-accent" : "ring-transparent hover:ring-line"
          }`}
          style={{ background: option.gradient }}
          aria-label={`Avatar ${option.id + 1}`}
        />
      ))}
    </div>
  );
}
