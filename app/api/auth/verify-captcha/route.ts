import { NextResponse } from "next/server";
import { verifyTurnstileToken } from "@/lib/turnstile";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Se llama ANTES de intentar el login contra Firebase Auth (que pasa directo del
// navegador al SDK de Firebase, sin tocar nuestro backend) -- asi el captcha frena
// intentos masivos de login/credential-stuffing antes de que lleguen a Firebase.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const captchaToken = typeof body?.captchaToken === "string" ? body.captchaToken : "";
  const ok = await verifyTurnstileToken(captchaToken);
  return NextResponse.json({ ok }, { status: ok ? 200 : 400 });
}
