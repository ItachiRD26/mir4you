import { NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase/admin";
import { usersCol, type UserDoc } from "@/lib/firebase/collections";
import { sendMail } from "@/lib/email";
import { passwordResetEmail } from "@/lib/emailTemplates";
import { normalizeLocale } from "@/lib/users";
import { SITE_URL } from "@/lib/siteUrl";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Reemplaza el sendPasswordResetEmail de Firebase que llamaba forgot-password/page.tsx
// directo desde el cliente -- ese correo salia con la plantilla generica de Firebase, sin
// marca y sin respetar el idioma del usuario. Generamos el link con el Admin SDK y lo
// mandamos nosotros con lib/emailTemplates.ts, igual que bienvenida/pago/comision. El link
// en si sigue abriendo la pagina de accion ALOJADA POR FIREBASE (no una pantalla propia) --
// eso no cambia, solo el correo que lo entrega.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const b = (body ?? {}) as Record<string, unknown>;
  const email = typeof b.email === "string" ? b.email.trim().toLowerCase() : "";
  const bodyLocale = typeof b.locale === "string" ? b.locale : null;

  // Siempre devolvemos ok:true exista o no el email -- mismo criterio anti-enumeracion
  // que tenia el flujo anterior (ver comentario que tenia forgot-password/page.tsx): este
  // formulario nunca debe poder usarse para averiguar que emails estan registrados.
  if (email && email.includes("@")) {
    try {
      const userRecord = await adminAuth.getUserByEmail(email);
      const resetLink = await adminAuth.generatePasswordResetLink(email, { url: `${SITE_URL}/login` });
      const userDoc = (await usersCol.doc(userRecord.uid).get()).data() as UserDoc | undefined;
      const name = userDoc?.name || userRecord.displayName || "";
      const locale = userDoc?.preferredLocale ?? normalizeLocale(bodyLocale);

      const content = passwordResetEmail({ name, resetLink }, locale);
      await sendMail({ to: email, subject: content.subject, html: content.html, text: content.text });
    } catch (err) {
      // auth/user-not-found cae aca a proposito -- se ignora, ver comentario de arriba.
      console.error("forgot-password: no se pudo generar/mandar el correo de reset:", err);
    }
  }

  return NextResponse.json({ ok: true });
}
