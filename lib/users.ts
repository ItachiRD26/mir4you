import { FieldValue } from "firebase-admin/firestore";
import type { UserDoc } from "@/lib/firebase/collections";
import { routing } from "@/i18n/routing";

type SupportedLocale = UserDoc["preferredLocale"];

export function normalizeLocale(raw: string | undefined | null): SupportedLocale {
  if (raw && (routing.locales as readonly string[]).includes(raw)) return raw as SupportedLocale;
  return routing.defaultLocale as SupportedLocale;
}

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
  locale?: string | null;
}): Omit<UserDoc, "createdAt" | "termsAcceptedAt"> & {
  createdAt: FirebaseFirestore.FieldValue;
  termsAcceptedAt: FirebaseFirestore.FieldValue;
} {
  return {
    email: input.email,
    name: input.name,
    createdAt: FieldValue.serverTimestamp(),
    subscriptionStatus: "none",
    subscriptionCurrentPeriodEnd: null,
    hasUsedFreeSearch: false,
    freeSearchUsedAt: null,
    role: "user",
    referralCode: null,
    referredByCode: input.referredByCode ?? null,
    referredByUid: input.referredByUid ?? null,
    firstPaymentDiscountUsed: false,
    preferredLocale: normalizeLocale(input.locale),
    renewalReminderSentAt: null,
    // Se estampa SIEMPRE que se crea una cuenta nueva, sin importar el metodo (email/
    // password via api/auth/register, que exige el checkbox antes de llegar aca -- o
    // Google via api/auth/session, que muestra el mismo aviso como texto junto al boton en
    // vez de un checkbox aparte, ver register/page.tsx y login/page.tsx).
    termsAcceptedAt: FieldValue.serverTimestamp(),
  };
}
