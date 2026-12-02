"use client";

import { useActionState } from "react";
import { becomeAffiliateAction } from "@/app/[locale]/(dashboard)/cuenta/actions";

type ActionResult = { error?: string };
const INITIAL: ActionResult = {};

// Alta de afiliado self-service (dic 2026: antes solo el dueño podia promover a alguien a
// influencer desde /admin -- esto le da a CUALQUIER usuario una forma de generar su propio
// link, ver becomeAffiliateAction en cuenta/actions.ts).
export default function BecomeAffiliateButton({
  locale,
  cta,
  pending: pendingLabel,
  errorFallback,
}: {
  locale: string;
  cta: string;
  pending: string;
  errorFallback: string;
}) {
  const [state, action, pending] = useActionState(
    async (_prev: ActionResult, formData: FormData) => becomeAffiliateAction(formData),
    INITIAL,
  );

  return (
    <form action={action} className="mt-4 flex flex-col items-start gap-2">
      <input type="hidden" name="locale" value={locale} />
      <button
        type="submit"
        disabled={pending}
        className="glow-cta rounded-xl border border-accent bg-accent-soft px-5 py-2.5 text-sm font-semibold text-accent transition hover:bg-accent hover:text-accent-ink disabled:opacity-60"
      >
        {pending ? pendingLabel : cta}
      </button>
      {state.error ? <span className="text-xs text-red-400">{errorFallback}</span> : null}
    </form>
  );
}
