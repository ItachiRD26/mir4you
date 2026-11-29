"use client";

import { useActionState } from "react";
import { createInfluencerAction, markCommissionPaidAction, recordPaymentAction } from "@/app/admin/actions";

type ActionResult = { error?: string };
const INITIAL: ActionResult = {};

export function CreateInfluencerForm() {
  const [state, action, pending] = useActionState(
    async (_prev: ActionResult, formData: FormData) => createInfluencerAction(formData),
    INITIAL,
  );

  return (
    <form action={action} className="flex flex-wrap items-end gap-3">
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-text-dim">Email del usuario</span>
        <input
          name="email"
          type="email"
          required
          placeholder="usuario@correo.com"
          className="rounded-lg border border-line bg-bg px-3 py-2 text-text outline-none focus:border-accent"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-text-dim">Codigo (opcional)</span>
        <input
          name="code"
          placeholder="se genera solo si lo dejas vacio"
          className="rounded-lg border border-line bg-bg px-3 py-2 uppercase text-text outline-none focus:border-accent"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-fg transition disabled:opacity-60"
      >
        {pending ? "Creando..." : "Hacer influencer"}
      </button>
      {state.error ? <span className="text-sm text-red-400">{state.error}</span> : null}
    </form>
  );
}

export function RecordPaymentForm({ userId }: { userId: string }) {
  const [state, action, pending] = useActionState(
    async (_prev: ActionResult, formData: FormData) => recordPaymentAction(formData),
    INITIAL,
  );

  return (
    <form action={action} className="flex items-center gap-2">
      <input type="hidden" name="userId" value={userId} />
      <select name="plan" defaultValue="monthly" className="rounded-lg border border-line bg-bg px-2 py-1.5 text-xs text-text outline-none focus:border-accent">
        <option value="weekly">Semanal</option>
        <option value="monthly">Mensual</option>
        <option value="annual">Anual</option>
      </select>
      <button
        type="submit"
        disabled={pending}
        className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-text transition hover:border-accent hover:text-accent disabled:opacity-60"
      >
        {pending ? "..." : "Registrar pago"}
      </button>
      {state.error ? <span className="text-xs text-red-400">{state.error}</span> : null}
    </form>
  );
}

export function MarkCommissionForm({ influencerUid, owedUsd }: { influencerUid: string; owedUsd: number }) {
  const [state, action, pending] = useActionState(
    async (_prev: ActionResult, formData: FormData) => markCommissionPaidAction(formData),
    INITIAL,
  );

  return (
    <form action={action} className="flex items-center gap-2">
      <input type="hidden" name="influencerUid" value={influencerUid} />
      <input
        name="amountUsd"
        type="number"
        step="0.01"
        min="0.01"
        max={owedUsd}
        defaultValue={owedUsd.toFixed(2)}
        className="w-24 rounded-lg border border-line bg-bg px-2 py-1.5 text-xs text-text outline-none focus:border-accent"
      />
      <button
        type="submit"
        disabled={pending}
        className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-text transition hover:border-accent hover:text-accent disabled:opacity-60"
      >
        {pending ? "..." : "Marcar pagado"}
      </button>
      {state.error ? <span className="text-xs text-red-400">{state.error}</span> : null}
    </form>
  );
}
