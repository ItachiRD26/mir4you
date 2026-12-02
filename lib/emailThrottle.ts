import { Timestamp } from "firebase-admin/firestore";
import { db } from "@/lib/firebase/admin";

const COOLDOWN_MS = 60_000;

// Freno anti-spam para los dos correos transaccionales que CUALQUIERA puede disparar sin
// estar logueado, con solo un email como input (reenviar verificacion, pedir reset de
// contraseña) -- auditoria de seguridad dic 2026: ninguno de los dos tenia limite, asi que
// un script podia hacer que mandemos correos reales sin parar a cualquier direccion (spam/
// acoso a esa persona, o agotar la cuota/reputacion de envio de Zoho). Comparten el mismo
// balde por email (no uno separado por endpoint) -- a efectos de abuso da lo mismo por cual
// de los dos te esten bombardeando. No hace falta nada mas fino que un enfriamiento simple:
// alcanza para cortar un script automatizado sin pedirle captcha a un formulario que hoy no
// tiene ninguno.
export async function isEmailThrottled(email: string): Promise<boolean> {
  const ref = db.collection("email_throttle").doc(email);
  const snap = await ref.get();
  const now = Date.now();

  if (snap.exists) {
    const lastSentAt = (snap.data()?.lastSentAt as Timestamp | undefined)?.toMillis() ?? 0;
    if (now - lastSentAt < COOLDOWN_MS) return true;
  }

  await ref.set({ lastSentAt: Timestamp.fromMillis(now) });
  return false;
}
