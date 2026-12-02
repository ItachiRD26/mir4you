import { payoutRequestsCol, referralsCol, usersCol, type PayoutRequestDoc, type ReferralDoc, type UserDoc } from "@/lib/firebase/collections";
import { isSubscriptionActive } from "@/lib/access";
import { ApprovePayoutForm, CreateInfluencerForm, MarkCommissionForm, RecordPaymentForm, RejectPayoutForm } from "@/app/admin/forms";

const PAYOUT_METHOD_LABELS: Record<PayoutRequestDoc["method"], string> = {
  usdt_bsc: "USDT (BSC)",
  wemix: "WEMIX",
  binance_id: "Binance ID",
};

// Siempre datos frescos de Firestore -- es un panel interno que se abre de vez en cuando,
// no tiene sentido cachear.
export const dynamic = "force-dynamic";

// Funcion comun (no un componente, ver timeAgo en app/shared.tsx para el mismo patron) --
// asi Date.now() no cae dentro del cuerpo de AdminPage, que la regla de purity de
// eslint-plugin-react-hooks trata como un componente y no permite llamadas impuras ahi.
function hoursSince(timestamp: FirebaseFirestore.Timestamp): number {
  return Math.floor((Date.now() - timestamp.toMillis()) / (60 * 60 * 1000));
}

function formatUsd(n: number): string {
  return `$${n.toFixed(2)}`;
}

interface InfluencerRow {
  uid: string;
  name: string;
  email: string;
  code: string;
  referredCount: number;
  paidCount: number;
  totalPaidUsd: number;
  totalCommissionOwedUsd: number;
  commissionPaidOutUsd: number;
}

export default async function AdminPage() {
  const [usersSnap, referralsSnap, pendingPayoutsSnap] = await Promise.all([
    usersCol.orderBy("createdAt", "desc").get(),
    referralsCol.get(),
    payoutRequestsCol.where("status", "==", "pending").get(),
  ]);

  const users = usersSnap.docs.map((doc) => ({ uid: doc.id, ...(doc.data() as UserDoc) }));
  const usersByUid = new Map(users.map((u) => [u.uid, u]));

  const referralsByInfluencer = new Map<string, ReferralDoc[]>();
  for (const doc of referralsSnap.docs) {
    const referral = doc.data() as ReferralDoc;
    const list = referralsByInfluencer.get(referral.influencerUid) ?? [];
    list.push(referral);
    referralsByInfluencer.set(referral.influencerUid, list);
  }

  const influencerRows: InfluencerRow[] = users
    .filter((u) => u.role === "influencer")
    .map((inf) => {
      const referrals = referralsByInfluencer.get(inf.uid) ?? [];
      return {
        uid: inf.uid,
        name: inf.name,
        email: inf.email,
        code: inf.referralCode ?? "--",
        referredCount: referrals.length,
        paidCount: referrals.filter((r) => r.hasPaid).length,
        totalPaidUsd: referrals.reduce((sum, r) => sum + r.totalPaidByReferredUsd, 0),
        totalCommissionOwedUsd: referrals.reduce((sum, r) => sum + r.totalCommissionOwedUsd, 0),
        commissionPaidOutUsd: referrals.reduce((sum, r) => sum + r.commissionPaidOutUsd, 0),
      };
    });

  const regularUsers = users.filter((u) => u.role !== "influencer");

  const influencerRowsByUid = new Map(influencerRows.map((row) => [row.uid, row]));

  // Datos de contexto para que el dueño pueda detectar algo raro ANTES de aprobar (pedido
  // explicito: "que no haya alguien haciendo algun fraude") -- al lado de cada solicitud se
  // muestra el rollup real del afiliado (cuantos referidos, cuanto generaron en total), asi
  // que una comision pedida que no cierra con esos numeros salta a la vista. "hoursPending"
  // ayuda a ver si alguna solicitud ya se esta pasando del SLA de 24-48hs que se le promete
  // al usuario.
  const pendingPayoutRows = pendingPayoutsSnap.docs
    .map((doc) => {
      const request = doc.data() as PayoutRequestDoc;
      const affiliate = usersByUid.get(request.uid);
      const context = influencerRowsByUid.get(request.uid);
      const hoursPending = hoursSince(request.requestedAt);
      return { id: doc.id, request, affiliate, context, hoursPending };
    })
    .sort((a, b) => b.hoursPending - a.hoursPending);

  return (
    <div className="flex flex-col gap-8">
      <section className="rounded-xl border border-line bg-surface p-5">
        <h2 className="mb-3 font-headline text-lg text-text">
          Solicitudes de pago pendientes ({pendingPayoutRows.length})
        </h2>
        <p className="mb-3 text-xs text-text-dim">SLA prometido: 24-48hs. Las mas viejas aparecen primero.</p>
        {pendingPayoutRows.length === 0 ? (
          <p className="text-sm text-text-dim">No hay solicitudes pendientes.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-text-dim">
                  <th className="py-2 pr-3 font-normal">Afiliado</th>
                  <th className="py-2 pr-3 font-normal">Monto</th>
                  <th className="py-2 pr-3 font-normal">Metodo</th>
                  <th className="py-2 pr-3 font-normal">Destino</th>
                  <th className="py-2 pr-3 font-normal">Contexto (referidos / generado)</th>
                  <th className="py-2 pr-3 font-normal">Esperando</th>
                  <th className="py-2 pr-3 font-normal">Accion</th>
                </tr>
              </thead>
              <tbody>
                {pendingPayoutRows.map(({ id, request, affiliate, context, hoursPending }) => (
                  <tr key={id} className="border-b border-line/60 align-top">
                    <td className="py-2.5 pr-3 text-text">
                      {affiliate?.name ?? "(usuario borrado)"}
                      <div className="text-xs text-text-dim">{affiliate?.email}</div>
                    </td>
                    <td className="py-2.5 pr-3 font-semibold text-accent">{formatUsd(request.amountUsd)}</td>
                    <td className="py-2.5 pr-3 text-text">{PAYOUT_METHOD_LABELS[request.method]}</td>
                    <td className="py-2.5 pr-3 font-mono text-xs text-text">{request.destination}</td>
                    <td className="py-2.5 pr-3 text-text-dim">
                      {context ? `${context.referredCount} referidos / ${formatUsd(context.totalPaidUsd)} generado` : "--"}
                    </td>
                    <td className={`py-2.5 pr-3 ${hoursPending > 48 ? "font-semibold text-red-400" : "text-text-dim"}`}>
                      {hoursPending}h
                    </td>
                    <td className="py-2.5 pr-3">
                      <div className="flex flex-col gap-2">
                        <ApprovePayoutForm requestId={id} />
                        <RejectPayoutForm requestId={id} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-line bg-surface p-5">
        <h2 className="mb-3 font-headline text-lg text-text">Hacer influencer a un usuario</h2>
        <CreateInfluencerForm />
      </section>

      <section className="rounded-xl border border-line bg-surface p-5">
        <h2 className="mb-3 font-headline text-lg text-text">Influencers ({influencerRows.length})</h2>
        {influencerRows.length === 0 ? (
          <p className="text-sm text-text-dim">Todavia no hiciste influencer a nadie.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-text-dim">
                  <th className="py-2 pr-3 font-normal">Influencer</th>
                  <th className="py-2 pr-3 font-normal">Codigo</th>
                  <th className="py-2 pr-3 font-normal">Referidos</th>
                  <th className="py-2 pr-3 font-normal">Pagaron</th>
                  <th className="py-2 pr-3 font-normal">Total generado</th>
                  <th className="py-2 pr-3 font-normal">Comision debida</th>
                  <th className="py-2 pr-3 font-normal">Comision pagada</th>
                  <th className="py-2 pr-3 font-normal">Pagarle</th>
                </tr>
              </thead>
              <tbody>
                {influencerRows.map((row) => (
                  <tr key={row.uid} className="border-b border-line/60 align-top">
                    <td className="py-2.5 pr-3 text-text">
                      {row.name}
                      <div className="text-xs text-text-dim">{row.email}</div>
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-text">{row.code}</td>
                    <td className="py-2.5 pr-3 text-text">{row.referredCount}</td>
                    <td className="py-2.5 pr-3 text-text">{row.paidCount}</td>
                    <td className="py-2.5 pr-3 text-text">{formatUsd(row.totalPaidUsd)}</td>
                    <td className="py-2.5 pr-3 font-semibold text-accent">{formatUsd(row.totalCommissionOwedUsd)}</td>
                    <td className="py-2.5 pr-3 text-text-dim">{formatUsd(row.commissionPaidOutUsd)}</td>
                    <td className="py-2.5 pr-3">
                      {row.totalCommissionOwedUsd > 0 ? (
                        <MarkCommissionForm influencerUid={row.uid} owedUsd={row.totalCommissionOwedUsd} />
                      ) : (
                        <span className="text-xs text-text-dim">Al dia</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-line bg-surface p-5">
        <h2 className="mb-3 font-headline text-lg text-text">Usuarios ({regularUsers.length})</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-text-dim">
                <th className="py-2 pr-3 font-normal">Usuario</th>
                <th className="py-2 pr-3 font-normal">Suscripcion</th>
                <th className="py-2 pr-3 font-normal">Vence</th>
                <th className="py-2 pr-3 font-normal">Referido por</th>
                <th className="py-2 pr-3 font-normal">Registrar pago</th>
              </tr>
            </thead>
            <tbody>
              {regularUsers.map((user) => (
                <tr key={user.uid} className="border-b border-line/60 align-top">
                  <td className="py-2.5 pr-3 text-text">
                    {user.name}
                    <div className="text-xs text-text-dim">{user.email}</div>
                  </td>
                  {/* Calculado en vivo (isSubscriptionActive), no el string crudo
                      subscriptionStatus -- ese campo solo se corrige a "expired" una vez
                      por hora via cron/subscription-expiry, asi que leerlo tal cual podia
                      mostrar "active" hasta una hora despues de vencida de verdad. */}
                  <td className="py-2.5 pr-3 text-text">{isSubscriptionActive(user) ? "Activa" : user.subscriptionStatus}</td>
                  <td className="py-2.5 pr-3 text-text-dim">
                    {user.subscriptionCurrentPeriodEnd
                      ? user.subscriptionCurrentPeriodEnd.toDate().toLocaleDateString("es-ES")
                      : "--"}
                  </td>
                  <td className="py-2.5 pr-3 font-mono text-text-dim">{user.referredByCode ?? "--"}</td>
                  <td className="py-2.5 pr-3">
                    <RecordPaymentForm userId={user.uid} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
