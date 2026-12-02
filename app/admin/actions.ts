"use server";

import { revalidatePath } from "next/cache";
import { isLocalAdminAllowed } from "@/lib/adminGuard";
import { usersCol, type UserDoc } from "@/lib/firebase/collections";
import {
  approvePayoutRequest,
  markInfluencerCommissionPaid,
  promoteToInfluencer,
  recordPayment,
  rejectPayoutRequest,
  suggestReferralCode,
} from "@/lib/referrals";
import type { PlanKey } from "@/lib/pricing";

// Cada accion revisa isLocalAdminAllowed() de nuevo aca adentro -- el layout ya bloquea la
// RUTA completa con notFound(), pero una Server Action es su propio endpoint interno; no
// hay que confiar solo en que el usuario llego a traves de la pagina.
function assertAllowed() {
  if (!isLocalAdminAllowed()) throw new Error("Solo disponible en local");
}

export async function createInfluencerAction(formData: FormData): Promise<{ error?: string }> {
  assertAllowed();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const desiredCode = String(formData.get("code") ?? "").trim();
  if (!email) return { error: "Falta el email" };

  const snap = await usersCol.where("email", "==", email).limit(1).get();
  if (snap.empty) return { error: `No existe ningun usuario con el email ${email}` };
  const uid = snap.docs[0].id;

  const code = desiredCode || suggestReferralCode((snap.docs[0].data() as UserDoc).name || email);
  const result = await promoteToInfluencer(uid, code);
  if ("error" in result) {
    const messages: Record<string, string> = {
      USER_NOT_FOUND: "Usuario no encontrado",
      CODE_TAKEN: "Ese codigo ya esta en uso",
      ALREADY_INFLUENCER: "Ese usuario ya es influencer",
    };
    return { error: messages[result.error] ?? result.error };
  }

  revalidatePath("/admin");
  return {};
}

export async function recordPaymentAction(formData: FormData): Promise<{ error?: string }> {
  assertAllowed();
  const userId = String(formData.get("userId") ?? "").trim();
  const plan = String(formData.get("plan") ?? "monthly") as PlanKey;
  if (!userId) return { error: "Falta el usuario" };

  try {
    await recordPayment({ userId, plan, recordedBy: "admin-manual" });
  } catch (err) {
    return { error: err instanceof Error ? err.message : "No se pudo registrar el pago" };
  }

  revalidatePath("/admin");
  return {};
}

export async function markCommissionPaidAction(formData: FormData): Promise<{ error?: string }> {
  assertAllowed();
  const influencerUid = String(formData.get("influencerUid") ?? "").trim();
  const amountUsd = Number(formData.get("amountUsd"));
  if (!influencerUid || !Number.isFinite(amountUsd) || amountUsd <= 0) {
    return { error: "Monto invalido" };
  }

  try {
    await markInfluencerCommissionPaid(influencerUid, amountUsd);
  } catch (err) {
    const messages: Record<string, string> = {
      INVALID_AMOUNT: "Monto invalido",
      AMOUNT_EXCEEDS_OWED: "Ese monto es mayor a lo que de verdad se le debe a este influencer",
    };
    const code = err instanceof Error ? err.message : "UNKNOWN";
    return { error: messages[code] ?? "No se pudo registrar el pago de comision" };
  }

  revalidatePath("/admin");
  return {};
}

// Aprobar = el dueño confirma que YA mando la plata por fuera de la app (a la direccion/
// Binance ID que el afiliado puso al pedirlo) -- ver approvePayoutRequest en
// lib/referrals.ts, que descuenta del saldo debido usando el monto FOTO de la solicitud,
// nunca uno que venga de este formulario.
export async function approvePayoutAction(formData: FormData): Promise<{ error?: string }> {
  assertAllowed();
  const requestId = String(formData.get("requestId") ?? "").trim();
  if (!requestId) return { error: "Falta la solicitud" };

  const result = await approvePayoutRequest(requestId);
  if (result.error) {
    const messages: Record<string, string> = {
      NOT_FOUND: "Esa solicitud no existe",
      NOT_PENDING: "Esa solicitud ya fue revisada",
      AMOUNT_EXCEEDS_OWED: "El saldo real debido ya cambio -- revisa el caso a mano antes de aprobar",
    };
    return { error: messages[result.error] ?? result.error };
  }

  revalidatePath("/admin");
  return {};
}

// Rechazar NO descuenta nada del saldo debido -- el afiliado puede volver a pedirlo
// despues (ver rejectPayoutRequest en lib/referrals.ts).
export async function rejectPayoutAction(formData: FormData): Promise<{ error?: string }> {
  assertAllowed();
  const requestId = String(formData.get("requestId") ?? "").trim();
  const reason = String(formData.get("reason") ?? "").trim();
  if (!requestId) return { error: "Falta la solicitud" };

  const result = await rejectPayoutRequest(requestId, reason);
  if (result.error) {
    const messages: Record<string, string> = {
      NOT_FOUND: "Esa solicitud no existe",
      NOT_PENDING: "Esa solicitud ya fue revisada",
    };
    return { error: messages[result.error] ?? result.error };
  }

  revalidatePath("/admin");
  return {};
}
