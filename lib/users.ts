import { FieldValue } from "firebase-admin/firestore";
import type { UserDoc } from "@/lib/firebase/collections";

// Antes /api/auth/register y /api/auth/session (login con Google, primera vez que se ve
// ese uid) armaban el mismo objeto a mano cada uno por su lado -- cualquier campo nuevo
// (como los de referidos de abajo) habia que acordarse de agregarlo en los DOS lugares, y
// un registro por Google lo pisaba en silencio si alguno se olvidaba. Un solo helper
// elimina ese riesgo.
export function buildNewUserDoc(input: {
  email: string;
  name: string;
  referredByCode?: string | null;
  referredByUid?: string | null;
}): Omit<UserDoc, "createdAt"> & { createdAt: FirebaseFirestore.FieldValue } {
  return {
    email: input.email,
    name: input.name,
    createdAt: FieldValue.serverTimestamp(),
    telegramChatId: null,
    telegramLinkToken: null,
    subscriptionStatus: "none",
    subscriptionCurrentPeriodEnd: null,
    hasUsedFreeSearch: false,
    freeSearchUsedAt: null,
    avatarId: null,
    role: "user",
    referralCode: null,
    referredByCode: input.referredByCode ?? null,
    referredByUid: input.referredByUid ?? null,
    firstPaymentDiscountUsed: false,
  };
}
