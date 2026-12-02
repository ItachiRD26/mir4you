"use client";

import { useActionState, useState } from "react";
import { requestPayoutAction } from "@/app/[locale]/(dashboard)/cuenta/actions";

type ActionResult = { error?: string };
const INITIAL: ActionResult = {};

type Method = "usdt_bsc" | "wemix" | "binance_id";

// Las 3 formas de pago que acepta el dueño (pedido explicito, dic 2026: "los usuarios para
// los pagos deben poner una direccion de deposito de USDT en la RED BSC o una direccion de
// WEMIX en la RED de wemix o en su efecto un BINANCE ID" -- nada de texto libre). El
// placeholder cambia segun el metodo elegido para guiar el formato esperado; el formato en
// si se valida de nuevo server-side en requestPayout (lib/referrals.ts), nunca solo aca.
const PLACEHOLDERS: Record<Method, string> = {
  usdt_bsc: "0x...",
  wemix: "0x...",
  binance_id: "Solo numeros",
};

export default function PayoutRequestForm({
  locale,
  owedUsd,
  labels,
}: {
  locale: string;
  owedUsd: number;
  labels: {
    methodLabel: string;
    methodUsdtBsc: string;
    methodWemix: string;
    methodBinanceId: string;
    destinationLabel: string;
    submitCta: string;
    pending: string;
    errorFallback: string;
  };
}) {
  const [method, setMethod] = useState<Method>("usdt_bsc");
  const [state, action, pending] = useActionState(
    async (_prev: ActionResult, formData: FormData) => requestPayoutAction(formData),
    INITIAL,
  );

  return (
    <form action={action} className="mt-4 flex flex-col gap-3">
      <input type="hidden" name="locale" value={locale} />
      <label className="flex flex-col gap-1.5 text-sm">
        <span className="text-text-dim">{labels.methodLabel}</span>
        <select
          name="method"
          value={method}
          onChange={(e) => setMethod(e.target.value as Method)}
          className="rounded-lg border border-line bg-bg px-3 py-2 text-text outline-none focus:border-accent"
        >
          <option value="usdt_bsc">{labels.methodUsdtBsc}</option>
          <option value="wemix">{labels.methodWemix}</option>
          <option value="binance_id">{labels.methodBinanceId}</option>
        </select>
      </label>
      <label className="flex flex-col gap-1.5 text-sm">
        <span className="text-text-dim">{labels.destinationLabel}</span>
        <input
          name="destination"
          required
          placeholder={PLACEHOLDERS[method]}
          className="rounded-lg border border-line bg-bg px-3 py-2 font-mono text-sm text-text outline-none focus:border-accent"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="self-start rounded-full border border-accent bg-accent-soft px-4 py-2 text-sm font-semibold text-accent transition hover:bg-accent hover:text-accent-ink disabled:opacity-60"
      >
        {pending ? labels.pending : `${labels.submitCta} ($${owedUsd.toFixed(2)})`}
      </button>
      {state.error ? <span className="text-xs text-red-400">{labels.errorFallback}</span> : null}
    </form>
  );
}
