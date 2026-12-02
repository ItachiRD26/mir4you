"use client";

import { useActionState, useState } from "react";
import {
  approvePayoutAction,
  createInfluencerAction,
  markCommissionPaidAction,
  recordPaymentAction,
  rejectPayoutAction,
} from "@/app/admin/actions";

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
      <input type="hidden" name="plan" value="monthly" />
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

export function ApprovePayoutForm({ requestId }: { requestId: string }) {
  const [state, action, pending] = useActionState(
    async (_prev: ActionResult, formData: FormData) => approvePayoutAction(formData),
    INITIAL,
  );

  return (
    <form action={action} className="flex items-center gap-2">
      <input type="hidden" name="requestId" value={requestId} />
      <button
        type="submit"
        disabled={pending}
        className="rounded-full border border-positive bg-positive-soft px-3 py-1.5 text-xs font-semibold text-positive transition hover:bg-positive hover:text-accent-ink disabled:opacity-60"
      >
        {pending ? "..." : "Ya le pague -- aprobar"}
      </button>
      {state.error ? <span className="text-xs text-red-400">{state.error}</span> : null}
    </form>
  );
}

export function RejectPayoutForm({ requestId }: { requestId: string }) {
  const [reason, setReason] = useState("");
  const [state, action, pending] = useActionState(
    async (_prev: ActionResult, formData: FormData) => rejectPayoutAction(formData),
    INITIAL,
  );

  return (
    <form action={action} className="flex items-center gap-2">
      <input type="hidden" name="requestId" value={requestId} />
      <input
        name="reason"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="Motivo (opcional)"
        className="w-36 rounded-lg border border-line bg-bg px-2 py-1.5 text-xs text-text outline-none focus:border-accent"
      />
      <button
        type="submit"
        disabled={pending}
        className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-text transition hover:border-red-400 hover:text-red-400 disabled:opacity-60"
      >
        {pending ? "..." : "Rechazar"}
      </button>
      {state.error ? <span className="text-xs text-red-400">{state.error}</span> : null}
    </form>
  );
}
