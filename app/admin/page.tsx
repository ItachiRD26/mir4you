import { referralsCol, usersCol, type ReferralDoc, type UserDoc } from "@/lib/firebase/collections";
import { isSubscriptionActive } from "@/lib/access";
import { CreateInfluencerForm, MarkCommissionForm, RecordPaymentForm } from "@/app/admin/forms";

// Siempre datos frescos de Firestore -- es un panel interno que se abre de vez en cuando,
// no tiene sentido cachear.
export const dynamic = "force-dynamic";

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
  const [usersSnap, referralsSnap] = await Promise.all([
    usersCol.orderBy("createdAt", "desc").get(),
    referralsCol.get(),
  ]);

  const users = usersSnap.docs.map((doc) => ({ uid: doc.id, ...(doc.data() as UserDoc) }));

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

  return (
    <div className="flex flex-col gap-8">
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
