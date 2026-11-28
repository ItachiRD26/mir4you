import { usersCol, type UserDoc } from "./firebase/collections";

// Sin busqueda gratis: decision del dueño (nov 2026) porque una gratis por cuenta
// invitaba a crear cuentas nuevas sin fin para no pagar nunca. Suscripcion activa o
// bloqueado, sin intermedio -- ver tambien los campos hasUsedFreeSearch/freeSearchUsedAt
// en UserDoc, que quedan sin uso (no se borran para no romper docs de usuarios viejos).
export type SearchGateResult = { allowed: true; reason: "subscribed" } | { allowed: false; reason: "blocked" };

export async function canSearch(uid: string): Promise<SearchGateResult> {
  const snap = await usersCol.doc(uid).get();
  const data = snap.data() as UserDoc | undefined;
  if (!data) return { allowed: false, reason: "blocked" };

  const periodEndMs = data.subscriptionCurrentPeriodEnd?.toMillis() ?? 0;
  if (data.subscriptionStatus === "active" && periodEndMs > Date.now()) {
    return { allowed: true, reason: "subscribed" };
  }
  return { allowed: false, reason: "blocked" };
}

export function isSubscriptionActive(userDoc: UserDoc | undefined): boolean {
  if (!userDoc) return false;
  const periodEndMs = userDoc.subscriptionCurrentPeriodEnd?.toMillis() ?? 0;
  return userDoc.subscriptionStatus === "active" && periodEndMs > Date.now();
}
