// Verificacion server-side de Cloudflare Turnstile. El secret key NUNCA se expone al
// cliente -- solo el site key (NEXT_PUBLIC_TURNSTILE_SITE_KEY) es publico.
export async function verifyTurnstileToken(token: string | undefined | null): Promise<boolean> {
  const secretKey = process.env.TURNSTILE_SECRET_KEY;
  if (!secretKey) {
    // Sin secret configurado todavia (desarrollo local antes de crear el widget en
    // Cloudflare) -- no bloquear el flujo con un token vacio, pero avisar fuerte en los
    // logs del servidor. Este chequeo va ANTES del "!token" a proposito: mientras no
    // haya widget real, el cliente nunca manda token, y eso no debe tumbar el registro.
    console.warn("TURNSTILE_SECRET_KEY no configurado -- captcha no se esta verificando de verdad");
    return true;
  }

  if (!token) return false;

  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret: secretKey, response: token }),
      signal: AbortSignal.timeout(8000),
    });
    const data = await res.json();
    return data.success === true;
  } catch {
    return false;
  }
}
