import { SITE_URL } from "@/lib/siteUrl";
import { MIN_PAYOUT_USD } from "@/lib/pricing";

export interface EmailContent {
  subject: string;
  html: string;
  text: string;
}

export type EmailLocale = "es" | "en" | "pt";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Shell comun (logo + cinta de acento + etiqueta de tipo + pie de pagina) para que todos
// los correos se vean consistentes entre si y con la marca del sitio -- estilos todos
// inline a proposito, la mayoria de los clientes de correo (Gmail, Outlook) ignoran o
// directamente borran un <style> en el head.
//
// Rediseño dic 2026 (pedido del dueño: "revisa todas las plantillas las vi media chafas
// mejoralas") -- el problema real no era un elemento puntual, era que las 8 plantillas
// eran la MISMA caja gris con texto adentro, sin ninguna señal visual de que tipo de
// correo era ni nada que se sintiera "del juego" como el resto del sitio. Se agrega: una
// cinta de acento arriba (misma idea que el borde angular del sitio), una etiqueta tipo
// "eyebrow" (mismo recurso que ya usa el hero de la landing) que dice de que se trata el
// correo de un vistazo, y bloques de "recibo"/stat en fuente monoespaciada para numeros y
// fechas en vez de dejarlos sueltos en parrafos -- la misma logica de "los datos van en
// font-data" que ya usa el resto del sitio, adaptada a lo que soporta HTML de correo.
const FOOTER_BY_LOCALE: Record<EmailLocale, string> = {
  es: "MIR4Hunter no está afiliado a Wemade ni a MIR4. Rastrea datos públicos del marketplace de xdraco.com.",
  en: "MIR4Hunter is not affiliated with Wemade or MIR4. It tracks public data from the xdraco.com marketplace.",
  pt: "MIR4Hunter não é afiliado à Wemade nem à MIR4. Rastreia dados públicos do marketplace xdraco.com.",
};

function emailShell(locale: EmailLocale, bodyHtml: string, opts?: { eyebrow?: string; preheader?: string }): string {
  const eyebrowHtml = opts?.eyebrow
    ? `<p style="margin:0 0 10px 0;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#f2a949;">${escapeHtml(opts.eyebrow)}</p>`
    : "";
  // Preheader: el texto que Gmail/Outlook muestran al lado del asunto en la bandeja de
  // entrada -- sin esto, usan las primeras palabras del HTML (hoy el logo), que no dice
  // nada util. display:none + un ancho/alto en 0 lo esconde del cuerpo del correo en si.
  const preheaderHtml = opts?.preheader
    ? `<div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;mso-hide:all;">${escapeHtml(opts.preheader)}</div>`
    : "";

  return `<!doctype html>
<html lang="${locale}">
  <head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /></head>
  <body style="margin:0;padding:0;background-color:#070a0d;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">
    ${preheaderHtml}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#070a0d;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" style="max-width:480px;background-color:#101620;border:1px solid #232c38;border-top:3px solid #f2a949;border-radius:10px;">
            <tr>
              <td style="padding:24px 28px 0 28px;">
                <span style="font-size:19px;font-weight:800;letter-spacing:-0.01em;color:#eef1f4;">MIR4</span><span style="font-size:19px;font-weight:800;letter-spacing:-0.01em;color:#f2a949;">HUNTER</span>
              </td>
            </tr>
            <tr>
              <td style="padding:18px 28px 28px 28px;color:#eef1f4;font-size:14px;line-height:1.6;">
                ${eyebrowHtml}${bodyHtml}
              </td>
            </tr>
            <tr>
              <td style="padding:16px 28px;border-top:1px solid #232c38;color:#8d98a6;font-size:12px;line-height:1.5;">
                ${FOOTER_BY_LOCALE[locale]}<br />
                <a href="${SITE_URL}" style="color:#8d98a6;">mir4hunter.com</a> · <a href="mailto:contact@mir4hunter.com" style="color:#8d98a6;">contact@mir4hunter.com</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function ctaButton(label: string, href: string): string {
  return `<a href="${href}" style="display:inline-block;background-color:#f2a949;color:#1a1206;font-weight:700;padding:11px 24px;border-radius:999px;text-decoration:none;font-size:14px;margin-top:6px;">${escapeHtml(label)}</a>`;
}

// Fila de "recibo" (label a la izquierda, valor en fuente monoespaciada a la derecha) --
// usa 'Courier New' en vez de --font-data (JetBrains Mono) del sitio porque los correos no
// pueden cargar fuentes de Google de forma confiable; es el fallback monoespaciado mas
// soportado entre clientes de correo.
function receiptRow(label: string, value: string, opts?: { accent?: boolean }): string {
  const valueColor = opts?.accent ? "#f2a949" : "#eef1f4";
  return `<tr>
    <td style="padding:9px 0;border-top:1px solid #232c38;font-size:13px;color:#8d98a6;">${escapeHtml(label)}</td>
    <td style="padding:9px 0;border-top:1px solid #232c38;font-size:13px;color:${valueColor};font-family:'Courier New',monospace;text-align:right;">${escapeHtml(value)}</td>
  </tr>`;
}

function receiptTable(rowsHtml: string): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:16px 0;">${rowsHtml}</table>`;
}

// Numero grande destacado (cuanto ganaste, cuanto tenes acumulado) -- mismo rol que un
// "stat" en el dashboard real, para que el numero mas importante del correo no quede
// perdido en un parrafo de texto corrido.
function statCallout(value: string, label: string): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:16px 0;background-color:#1a1206;border:1px solid rgba(242,169,73,0.35);border-radius:8px;">
    <tr>
      <td style="padding:16px 18px;text-align:center;">
        <div style="font-family:'Courier New',monospace;font-size:26px;font-weight:700;color:#f2a949;line-height:1.2;">${escapeHtml(value)}</div>
        <div style="margin-top:3px;font-size:12px;color:#8d98a6;">${escapeHtml(label)}</div>
      </td>
    </tr>
  </table>`;
}

// Nombres de clase tal cual los usa el juego (no son sustantivos comunes, son el nombre
// propio de la clase) -- se muestran igual en los 3 idiomas, por eso no hace falta
// localizarlos. Copia chica y local a proposito (en vez de importar CLASS_LABELS de
// app/shared.tsx) para no arrastrar ese archivo -- que exporta componentes React y
// next/image -- a este modulo, que corre del lado del cron/servidor de correos.
const CLASS_NAMES: Record<number, string> = {
  1: "Warrior",
  2: "Sorcerer",
  3: "Taoist",
  4: "Arbalist",
  5: "Lancer",
  6: "Darkist",
  7: "Lionheart",
};

export interface AlertMatchSummary {
  id: string;
  url: string;
  nivel: number;
  clase: number;
  poder: number;
  precio_usd: number;
  servidor: string;
}

// Cada match ahora es una fila tipo "ledger" (nombre/servidor a la izquierda, precio
// grande en dorado a la derecha) en vez de una linea de texto plana -- mismo lenguaje
// visual que las tarjetas de cuenta del sitio.
function matchRowHtml(m: AlertMatchSummary): string {
  const clase = CLASS_NAMES[m.clase] ?? "?";
  return `<tr>
    <td style="padding:12px 0;border-top:1px solid #232c38;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        <tr>
          <td style="font-size:13px;">
            <a href="${escapeHtml(m.url)}" style="color:#eef1f4;text-decoration:none;font-weight:600;">Nv.${m.nivel} ${escapeHtml(clase)}</a>
            <div style="margin-top:2px;font-size:12px;color:#8d98a6;">${escapeHtml(m.servidor)} -- Poder ${m.poder.toLocaleString("en-US")}</div>
          </td>
          <td style="font-family:'Courier New',monospace;font-size:15px;font-weight:700;color:#facc15;text-align:right;white-space:nowrap;">$${m.precio_usd.toFixed(2)}</td>
        </tr>
      </table>
    </td>
  </tr>`;
}

function matchRowText(m: AlertMatchSummary): string {
  const clase = CLASS_NAMES[m.clase] ?? "?";
  return `- Nv.${m.nivel} ${clase} -- ${m.servidor} -- Poder ${m.poder} -- $${m.precio_usd.toFixed(2)} -- ${m.url}`;
}

export function alertMatchEmail(
  params: { name: string; alertName: string; matches: AlertMatchSummary[] },
  locale: EmailLocale = "es",
): EmailContent {
  const safeName = escapeHtml(params.name || "");
  const safeAlertName = escapeHtml(params.alertName || "");
  const rowsHtml = params.matches.map(matchRowHtml).join("");
  const rowsText = params.matches.map(matchRowText).join("\n");

  if (locale === "en") {
    const greeting = safeName ? `Hi, ${safeName}!` : "Hi!";
    const plural = params.matches.length === 1 ? "account" : "accounts";
    const html = emailShell(
      "en",
      `
      <h1 style="margin:0 0 12px 0;font-size:19px;color:#eef1f4;">${greeting}</h1>
      <p style="margin:0 0 12px 0;">Your alert <strong>"${safeAlertName}"</strong> just found <strong style="color:#f2a949;">${params.matches.length}</strong> new ${plural} matching what you're looking for.</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rowsHtml}</table>
      <div style="margin-top:20px;">${ctaButton("Manage my alerts", `${SITE_URL}/alertas`)}</div>
    `,
      { eyebrow: "New match", preheader: `${params.matches.length} new ${plural} found for "${params.alertName}"` },
    );
    const text = `${greeting}\n\nYour alert "${params.alertName}" found ${params.matches.length} new ${plural}:\n\n${rowsText}\n\nManage your alerts: ${SITE_URL}/alertas`;
    return { subject: `${params.matches.length} new match for "${params.alertName}" -- MIR4Hunter`, html, text };
  }

  if (locale === "pt") {
    const greeting = safeName ? `Olá, ${safeName}!` : "Olá!";
    const html = emailShell(
      "pt",
      `
      <h1 style="margin:0 0 12px 0;font-size:19px;color:#eef1f4;">${greeting}</h1>
      <p style="margin:0 0 12px 0;">Sua alerta <strong>"${safeAlertName}"</strong> encontrou <strong style="color:#f2a949;">${params.matches.length}</strong> conta(s) nova(s) que combinam com o que você procura.</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rowsHtml}</table>
      <div style="margin-top:20px;">${ctaButton("Gerenciar minhas alertas", `${SITE_URL}/alertas`)}</div>
    `,
      { eyebrow: "Nova combinação", preheader: `${params.matches.length} conta(s) nova(s) encontrada(s) para "${params.alertName}"` },
    );
    const text = `${greeting}\n\nSua alerta "${params.alertName}" encontrou ${params.matches.length} conta(s) nova(s):\n\n${rowsText}\n\nGerencie suas alertas: ${SITE_URL}/alertas`;
    return { subject: `${params.matches.length} conta(s) nova(s) para "${params.alertName}" -- MIR4Hunter`, html, text };
  }

  const greeting = safeName ? `¡Hola, ${safeName}!` : "¡Hola!";
  const html = emailShell(
    "es",
    `
    <h1 style="margin:0 0 12px 0;font-size:19px;color:#eef1f4;">${greeting}</h1>
    <p style="margin:0 0 12px 0;">Tu alerta <strong>"${safeAlertName}"</strong> encontró <strong style="color:#f2a949;">${params.matches.length}</strong> cuenta(s) nueva(s) que matchean lo que buscabas.</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rowsHtml}</table>
    <div style="margin-top:20px;">${ctaButton("Gestionar mis alertas", `${SITE_URL}/alertas`)}</div>
  `,
    { eyebrow: "Nueva coincidencia", preheader: `Encontramos ${params.matches.length} cuenta(s) nueva(s) para "${params.alertName}"` },
  );
  const text = `${greeting}\n\nTu alerta "${params.alertName}" encontró ${params.matches.length} cuenta(s) nueva(s):\n\n${rowsText}\n\nGestioná tus alertas: ${SITE_URL}/alertas`;
  return { subject: `${params.matches.length} cuenta(s) nueva(s) para "${params.alertName}" -- MIR4Hunter`, html, text };
}

export function welcomeEmail(name: string, locale: EmailLocale = "es"): EmailContent {
  const safeName = escapeHtml(name || "");

  if (locale === "en") {
    const greeting = safeName ? `Hi, ${safeName}!` : "Hi!";
    const html = emailShell(
      "en",
      `
      <h1 style="margin:0 0 12px 0;font-size:19px;color:#eef1f4;">${greeting}</h1>
      <p style="margin:0 0 16px 0;">Thanks for creating your MIR4Hunter account. We scan the MIR4 marketplace on xdraco.com around the clock, so you'll know the moment the account you're looking for shows up.</p>
      <p style="margin:0 0 20px 0;">To start searching, activate your subscription from your account -- paid 100% in crypto, no card needed.</p>
      ${ctaButton("Activate my account", `${SITE_URL}/cuenta`)}
    `,
      { eyebrow: "Welcome", preheader: "Activate your subscription to start searching the MIR4 marketplace." },
    );
    const text = `${greeting}\n\nThanks for creating your MIR4Hunter account. To start searching, activate your subscription at ${SITE_URL}/cuenta`;
    return { subject: "Welcome to MIR4Hunter", html, text };
  }

  if (locale === "pt") {
    const greeting = safeName ? `Olá, ${safeName}!` : "Olá!";
    const html = emailShell(
      "pt",
      `
      <h1 style="margin:0 0 12px 0;font-size:19px;color:#eef1f4;">${greeting}</h1>
      <p style="margin:0 0 16px 0;">Obrigado por criar sua conta no MIR4Hunter. Escaneamos o marketplace do MIR4 na xdraco.com sem parar, para você saber assim que a conta que procura aparecer.</p>
      <p style="margin:0 0 20px 0;">Para começar a buscar, ative sua assinatura na sua conta -- pago 100% em cripto, sem cartão.</p>
      ${ctaButton("Ativar minha conta", `${SITE_URL}/cuenta`)}
    `,
      { eyebrow: "Bem-vindo", preheader: "Ative sua assinatura para começar a buscar no marketplace do MIR4." },
    );
    const text = `${greeting}\n\nObrigado por criar sua conta no MIR4Hunter. Para começar a buscar, ative sua assinatura em ${SITE_URL}/cuenta`;
    return { subject: "Bem-vindo ao MIR4Hunter", html, text };
  }

  const greeting = safeName ? `¡Hola, ${safeName}!` : "¡Hola!";
  const html = emailShell(
    "es",
    `
    <h1 style="margin:0 0 12px 0;font-size:19px;color:#eef1f4;">${greeting}</h1>
    <p style="margin:0 0 16px 0;">Gracias por crear tu cuenta en MIR4Hunter. Escaneamos el marketplace de MIR4 en xdraco.com sin parar, así te enterás apenas aparece la cuenta que buscás.</p>
    <p style="margin:0 0 20px 0;">Para empezar a buscar, activá tu suscripción desde tu cuenta -- se paga 100% en cripto, sin tarjeta.</p>
    ${ctaButton("Activar mi cuenta", `${SITE_URL}/cuenta`)}
  `,
    { eyebrow: "Bienvenido", preheader: "Activá tu suscripción para empezar a buscar en el marketplace de MIR4." },
  );
  const text = `${greeting}\n\nGracias por crear tu cuenta en MIR4Hunter. Para empezar a buscar, activá tu suscripción desde ${SITE_URL}/cuenta`;
  return { subject: "Bienvenido a MIR4Hunter", html, text };
}

export function passwordResetEmail(
  params: { name: string; resetLink: string },
  locale: EmailLocale = "es",
): EmailContent {
  const safeName = escapeHtml(params.name || "");

  if (locale === "en") {
    const greeting = safeName ? `Hi, ${safeName}!` : "Hi!";
    const html = emailShell(
      "en",
      `
      <h1 style="margin:0 0 12px 0;font-size:19px;color:#eef1f4;">${greeting}</h1>
      <p style="margin:0 0 16px 0;">We got a request to reset your MIR4Hunter password. Tap the button below to choose a new one.</p>
      ${ctaButton("Reset my password", params.resetLink)}
      <p style="margin:20px 0 0 0;font-size:12px;color:#8d98a6;">If you didn't ask for this, you can safely ignore this email -- your password won't change.</p>
    `,
      { eyebrow: "Password reset", preheader: "Tap the button to choose a new MIR4Hunter password." },
    );
    const text = `${greeting}\n\nReset your MIR4Hunter password: ${params.resetLink}\n\nIf you didn't ask for this, ignore this email.`;
    return { subject: "Reset your password -- MIR4Hunter", html, text };
  }

  if (locale === "pt") {
    const greeting = safeName ? `Olá, ${safeName}!` : "Olá!";
    const html = emailShell(
      "pt",
      `
      <h1 style="margin:0 0 12px 0;font-size:19px;color:#eef1f4;">${greeting}</h1>
      <p style="margin:0 0 16px 0;">Recebemos um pedido para redefinir sua senha do MIR4Hunter. Toque no botão abaixo para escolher uma nova.</p>
      ${ctaButton("Redefinir minha senha", params.resetLink)}
      <p style="margin:20px 0 0 0;font-size:12px;color:#8d98a6;">Se você não pediu isso, pode ignorar este email -- sua senha não vai mudar.</p>
    `,
      { eyebrow: "Redefinição de senha", preheader: "Toque no botão para escolher uma nova senha do MIR4Hunter." },
    );
    const text = `${greeting}\n\nRedefina sua senha do MIR4Hunter: ${params.resetLink}\n\nSe você não pediu isso, ignore este email.`;
    return { subject: "Redefina sua senha -- MIR4Hunter", html, text };
  }

  const greeting = safeName ? `¡Hola, ${safeName}!` : "¡Hola!";
  const html = emailShell(
    "es",
    `
    <h1 style="margin:0 0 12px 0;font-size:19px;color:#eef1f4;">${greeting}</h1>
    <p style="margin:0 0 16px 0;">Recibimos un pedido para resetear tu contraseña de MIR4Hunter. Tocá el botón de abajo para elegir una nueva.</p>
    ${ctaButton("Resetear mi contraseña", params.resetLink)}
    <p style="margin:20px 0 0 0;font-size:12px;color:#8d98a6;">Si no pediste esto, podés ignorar este correo -- tu contraseña no va a cambiar.</p>
  `,
    { eyebrow: "Reseteo de contraseña", preheader: "Tocá el botón para elegir una nueva contraseña de MIR4Hunter." },
  );
  const text = `${greeting}\n\nReseteá tu contraseña de MIR4Hunter: ${params.resetLink}\n\nSi no pediste esto, ignorá este correo.`;
  return { subject: "Reseteá tu contraseña -- MIR4Hunter", html, text };
}

// Pedido del dueño, dic 2026: "para evitar bots pedimos confirmar el correo electronico a
// los que crean las cuentas con el mero correo, a los de google no hace falta" -- Google ya
// verifica el email por su cuenta (emailVerified llega en true de entrada en ese flujo), asi
// que este correo SOLO se manda para el registro con email/password (ver
// api/auth/register/route.ts). handleCodeInApp:true -- el link abre /verify-email (pagina
// propia que logea directo), no la pagina generica alojada por Firebase.
export function verifyEmailEmail(
  params: { name: string; verifyLink: string },
  locale: EmailLocale = "es",
): EmailContent {
  const safeName = escapeHtml(params.name || "");

  if (locale === "en") {
    const greeting = safeName ? `Hi, ${safeName}!` : "Hi!";
    const html = emailShell(
      "en",
      `
      <h1 style="margin:0 0 12px 0;font-size:19px;color:#eef1f4;">${greeting}</h1>
      <p style="margin:0 0 16px 0;">Thanks for creating your MIR4Hunter account. Confirm your email to finish setting it up -- it only takes a second.</p>
      ${ctaButton("Confirm my email", params.verifyLink)}
      <p style="margin:20px 0 0 0;font-size:12px;color:#8d98a6;">If you didn't create this account, you can safely ignore this email.</p>
    `,
      { eyebrow: "Confirm your account", preheader: "Confirm your email to activate your MIR4Hunter account." },
    );
    const text = `${greeting}\n\nConfirm your MIR4Hunter email: ${params.verifyLink}\n\nIf you didn't create this account, ignore this email.`;
    return { subject: "Confirm your email -- MIR4Hunter", html, text };
  }

  if (locale === "pt") {
    const greeting = safeName ? `Olá, ${safeName}!` : "Olá!";
    const html = emailShell(
      "pt",
      `
      <h1 style="margin:0 0 12px 0;font-size:19px;color:#eef1f4;">${greeting}</h1>
      <p style="margin:0 0 16px 0;">Obrigado por criar sua conta no MIR4Hunter. Confirme seu email para terminar de configurá-la -- leva só um segundo.</p>
      ${ctaButton("Confirmar meu email", params.verifyLink)}
      <p style="margin:20px 0 0 0;font-size:12px;color:#8d98a6;">Se você não criou essa conta, pode ignorar este email.</p>
    `,
      { eyebrow: "Confirme sua conta", preheader: "Confirme seu email para ativar sua conta no MIR4Hunter." },
    );
    const text = `${greeting}\n\nConfirme seu email do MIR4Hunter: ${params.verifyLink}\n\nSe você não criou essa conta, ignore este email.`;
    return { subject: "Confirme seu email -- MIR4Hunter", html, text };
  }

  const greeting = safeName ? `¡Hola, ${safeName}!` : "¡Hola!";
  const html = emailShell(
    "es",
    `
    <h1 style="margin:0 0 12px 0;font-size:19px;color:#eef1f4;">${greeting}</h1>
    <p style="margin:0 0 16px 0;">Gracias por crear tu cuenta en MIR4Hunter. Confirmá tu email para terminar de configurarla -- tarda un segundo.</p>
    ${ctaButton("Confirmar mi email", params.verifyLink)}
    <p style="margin:20px 0 0 0;font-size:12px;color:#8d98a6;">Si no creaste esta cuenta, podés ignorar este correo.</p>
  `,
    { eyebrow: "Confirmá tu cuenta", preheader: "Confirmá tu email para activar tu cuenta de MIR4Hunter." },
  );
  const text = `${greeting}\n\nConfirmá tu email de MIR4Hunter: ${params.verifyLink}\n\nSi no creaste esta cuenta, ignorá este correo.`;
  return { subject: "Confirmá tu email -- MIR4Hunter", html, text };
}

export function paymentConfirmationEmail(
  params: { name: string; amountUsd: number; periodEnd: Date },
  locale: EmailLocale = "es",
): EmailContent {
  const safeName = escapeHtml(params.name || "");
  const amount = params.amountUsd.toFixed(2);

  if (locale === "en") {
    const greeting = safeName ? `Thanks, ${safeName}!` : "Thanks!";
    const periodEndStr = params.periodEnd.toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" });
    const html = emailShell(
      "en",
      `
      <h1 style="margin:0 0 12px 0;font-size:19px;color:#eef1f4;">${greeting}</h1>
      <p style="margin:0 0 4px 0;">Your MIR4Hunter subscription is now active.</p>
      ${receiptTable(receiptRow("Amount paid", `$${amount}`, { accent: true }) + receiptRow("Access until", periodEndStr))}
      <p style="margin:0 0 20px 0;font-size:13px;color:#8d98a6;">Since it's a crypto payment, it doesn't auto-renew -- when that date gets close, come back to your account to renew.</p>
      ${ctaButton("Go search accounts", `${SITE_URL}/dashboard`)}
    `,
      { eyebrow: "Payment confirmed", preheader: `Your $${amount} payment is in -- access runs through ${periodEndStr}.` },
    );
    const text = `${greeting}\n\nWe received your $${amount} payment. Your access runs through ${periodEndStr}. Go to ${SITE_URL}/dashboard to search.`;
    return { subject: "Your payment is in -- MIR4Hunter", html, text };
  }

  if (locale === "pt") {
    const greeting = safeName ? `Obrigado, ${safeName}!` : "Obrigado!";
    const periodEndStr = params.periodEnd.toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
    const html = emailShell(
      "pt",
      `
      <h1 style="margin:0 0 12px 0;font-size:19px;color:#eef1f4;">${greeting}</h1>
      <p style="margin:0 0 4px 0;">Sua assinatura do MIR4Hunter já está ativa.</p>
      ${receiptTable(receiptRow("Valor pago", `US$ ${amount}`, { accent: true }) + receiptRow("Acesso até", periodEndStr))}
      <p style="margin:0 0 20px 0;font-size:13px;color:#8d98a6;">Como é um pagamento em cripto, não renova automaticamente -- quando essa data estiver chegando, volte à sua conta para renovar.</p>
      ${ctaButton("Buscar contas", `${SITE_URL}/dashboard`)}
    `,
      { eyebrow: "Pagamento confirmado", preheader: `Seu pagamento de US$ ${amount} foi confirmado -- acesso válido até ${periodEndStr}.` },
    );
    const text = `${greeting}\n\nRecebemos seu pagamento de US$ ${amount}. Seu acesso vale até ${periodEndStr}. Acesse ${SITE_URL}/dashboard para buscar.`;
    return { subject: "Seu pagamento foi confirmado -- MIR4Hunter", html, text };
  }

  const greeting = safeName ? `¡Gracias, ${safeName}!` : "¡Gracias!";
  const periodEndStr = params.periodEnd.toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
  const html = emailShell(
    "es",
    `
    <h1 style="margin:0 0 12px 0;font-size:19px;color:#eef1f4;">${greeting}</h1>
    <p style="margin:0 0 4px 0;">Tu suscripción a MIR4Hunter ya está activa.</p>
    ${receiptTable(receiptRow("Monto pagado", `$${amount}`, { accent: true }) + receiptRow("Acceso hasta", periodEndStr))}
    <p style="margin:0 0 20px 0;font-size:13px;color:#8d98a6;">Como es un pago en cripto, no se renueva solo -- cuando se acerque la fecha, volvé a tu cuenta para renovar.</p>
    ${ctaButton("Ir a buscar cuentas", `${SITE_URL}/dashboard`)}
  `,
    { eyebrow: "Pago confirmado", preheader: `Tu pago de $${amount} se acreditó -- tu acceso dura hasta el ${periodEndStr}.` },
  );
  const text = `${greeting}\n\nRecibimos tu pago de $${amount}. Tu acceso dura hasta el ${periodEndStr}. Entrá a ${SITE_URL}/dashboard para buscar.`;
  return { subject: "Tu pago se acreditó -- MIR4Hunter", html, text };
}

// Recordatorio ANTES del vencimiento (nuevo, dic 2026, pedido del dueño: "necesitamos un
// flujo fijo de usuarios mensuales... para eso hice el sistema de referidos" + el hallazgo
// de que en cripto no existe un auto-cobro real -- ver sendRenewalReminders en
// lib/subscriptions.ts). subscriptionExpiredEmail (abajo) avisa DESPUES de que ya se corto
// el acceso; este avisa ANTES, mientras todavia hay tiempo de renovar sin cortes.
export function subscriptionRenewalReminderEmail(
  params: { name: string; periodEnd: Date },
  locale: EmailLocale = "es",
): EmailContent {
  const safeName = escapeHtml(params.name || "");

  if (locale === "en") {
    const greeting = safeName ? `Hi, ${safeName}!` : "Hi!";
    const periodEndStr = params.periodEnd.toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" });
    const html = emailShell(
      "en",
      `
      <h1 style="margin:0 0 12px 0;font-size:19px;color:#eef1f4;">${greeting}</h1>
      <p style="margin:0 0 4px 0;">Your MIR4Hunter subscription is about to expire.</p>
      ${statCallout(periodEndStr, "Access ends on")}
      <p style="margin:0 0 20px 0;font-size:13px;color:#8d98a6;">Crypto payments don't auto-renew, so nothing will be charged automatically -- renew before that date if you want to keep searching without interruption.</p>
      ${ctaButton("Renew my subscription", `${SITE_URL}/cuenta`)}
    `,
      { eyebrow: "Expiring soon", preheader: `Your access ends on ${periodEndStr} -- renew to keep searching without interruption.` },
    );
    const text = `${greeting}\n\nYour MIR4Hunter subscription ends on ${periodEndStr}. It won't auto-renew -- renew at ${SITE_URL}/cuenta to keep searching.`;
    return { subject: "Your subscription is expiring soon -- MIR4Hunter", html, text };
  }

  if (locale === "pt") {
    const greeting = safeName ? `Olá, ${safeName}!` : "Olá!";
    const periodEndStr = params.periodEnd.toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
    const html = emailShell(
      "pt",
      `
      <h1 style="margin:0 0 12px 0;font-size:19px;color:#eef1f4;">${greeting}</h1>
      <p style="margin:0 0 4px 0;">Sua assinatura do MIR4Hunter está prestes a vencer.</p>
      ${statCallout(periodEndStr, "Acesso válido até")}
      <p style="margin:0 0 20px 0;font-size:13px;color:#8d98a6;">Pagamentos em cripto não renovam sozinhos, então nada será cobrado automaticamente -- renove antes dessa data se quiser continuar buscando sem interrupções.</p>
      ${ctaButton("Renovar minha assinatura", `${SITE_URL}/cuenta`)}
    `,
      { eyebrow: "Vence em breve", preheader: `Seu acesso vale até ${periodEndStr} -- renove pra continuar buscando sem interrupções.` },
    );
    const text = `${greeting}\n\nSua assinatura do MIR4Hunter vence em ${periodEndStr}. Não renova sozinha -- renove em ${SITE_URL}/cuenta pra continuar buscando.`;
    return { subject: "Sua assinatura vence em breve -- MIR4Hunter", html, text };
  }

  const greeting = safeName ? `¡Hola, ${safeName}!` : "¡Hola!";
  const periodEndStr = params.periodEnd.toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
  const html = emailShell(
    "es",
    `
    <h1 style="margin:0 0 12px 0;font-size:19px;color:#eef1f4;">${greeting}</h1>
    <p style="margin:0 0 4px 0;">Tu suscripción a MIR4Hunter está por vencer.</p>
    ${statCallout(periodEndStr, "Acceso válido hasta")}
    <p style="margin:0 0 20px 0;font-size:13px;color:#8d98a6;">Los pagos en cripto no se renuevan solos, así que no te vamos a cobrar nada sin que vos lo hagas -- renovala antes de esa fecha si querés seguir buscando sin cortes.</p>
    ${ctaButton("Renovar mi suscripción", `${SITE_URL}/cuenta`)}
  `,
    { eyebrow: "Vence pronto", preheader: `Tu acceso dura hasta el ${periodEndStr} -- renovala para seguir buscando sin cortes.` },
  );
  const text = `${greeting}\n\nTu suscripción a MIR4Hunter vence el ${periodEndStr}. No se renueva sola -- renovala en ${SITE_URL}/cuenta para seguir buscando.`;
  return { subject: "Tu suscripción vence pronto -- MIR4Hunter", html, text };
}

export function subscriptionExpiredEmail(params: { name: string }, locale: EmailLocale = "es"): EmailContent {
  const safeName = escapeHtml(params.name || "");

  if (locale === "en") {
    const greeting = safeName ? `Hi, ${safeName}!` : "Hi!";
    const html = emailShell(
      "en",
      `
      <h1 style="margin:0 0 12px 0;font-size:19px;color:#eef1f4;">${greeting}</h1>
      <p style="margin:0 0 16px 0;">Your MIR4Hunter subscription just expired, so searching is paused for now.</p>
      <p style="margin:0 0 20px 0;">Renew whenever you want to keep scanning the marketplace -- it's a crypto payment, so nothing auto-renews or auto-charges you.</p>
      ${ctaButton("Renew my subscription", `${SITE_URL}/cuenta`)}
    `,
      { eyebrow: "Subscription expired", preheader: "Your access is paused -- renew whenever you want to keep searching." },
    );
    const text = `${greeting}\n\nYour MIR4Hunter subscription just expired. Renew at ${SITE_URL}/cuenta to keep searching.`;
    return { subject: "Your subscription expired -- MIR4Hunter", html, text };
  }

  if (locale === "pt") {
    const greeting = safeName ? `Olá, ${safeName}!` : "Olá!";
    const html = emailShell(
      "pt",
      `
      <h1 style="margin:0 0 12px 0;font-size:19px;color:#eef1f4;">${greeting}</h1>
      <p style="margin:0 0 16px 0;">Sua assinatura do MIR4Hunter venceu, então as buscas ficam pausadas por agora.</p>
      <p style="margin:0 0 20px 0;">Renove quando quiser continuar escaneando o marketplace -- é um pagamento em cripto, não renova nem cobra automaticamente.</p>
      ${ctaButton("Renovar minha assinatura", `${SITE_URL}/cuenta`)}
    `,
      { eyebrow: "Assinatura vencida", preheader: "Seu acesso está pausado -- renove quando quiser continuar buscando." },
    );
    const text = `${greeting}\n\nSua assinatura do MIR4Hunter venceu. Renove em ${SITE_URL}/cuenta para continuar buscando.`;
    return { subject: "Sua assinatura venceu -- MIR4Hunter", html, text };
  }

  const greeting = safeName ? `¡Hola, ${safeName}!` : "¡Hola!";
  const html = emailShell(
    "es",
    `
    <h1 style="margin:0 0 12px 0;font-size:19px;color:#eef1f4;">${greeting}</h1>
    <p style="margin:0 0 16px 0;">Tu suscripción a MIR4Hunter venció, así que las búsquedas quedan pausadas por ahora.</p>
    <p style="margin:0 0 20px 0;">Renová cuando quieras seguir escaneando el marketplace -- es un pago en cripto, no se renueva ni te cobra solo.</p>
    ${ctaButton("Renovar mi suscripción", `${SITE_URL}/cuenta`)}
  `,
    { eyebrow: "Suscripción vencida", preheader: "Tu acceso quedó pausado -- renovalo cuando quieras seguir buscando." },
  );
  const text = `${greeting}\n\nTu suscripción a MIR4Hunter venció. Renová en ${SITE_URL}/cuenta para seguir buscando.`;
  return { subject: "Tu suscripción venció -- MIR4Hunter", html, text };
}

export function commissionEarnedEmail(
  params: { influencerName: string; referredName: string; commissionUsd: number; totalOwedUsd: number },
  locale: EmailLocale = "es",
): EmailContent {
  const safeInfluencer = escapeHtml(params.influencerName || "");
  const commission = params.commissionUsd.toFixed(2);
  const totalOwed = params.totalOwedUsd.toFixed(2);
  // Reemplaza "nos vamos a poner en contacto para coordinar el pago" (texto viejo, de
  // cuando no existia el pedido de pago self-service) -- dic 2026: ahora el propio
  // afiliado pide el pago desde su cuenta apenas llega al minimo (ver requestPayout en
  // lib/referrals.ts), asi que el correo tiene que decirle eso, no hacerlo esperar a que
  // el dueño lo contacte.
  const canRequestPayout = params.totalOwedUsd >= MIN_PAYOUT_USD;
  const missingUsd = (MIN_PAYOUT_USD - params.totalOwedUsd).toFixed(2);

  if (locale === "en") {
    const safeReferred = escapeHtml(params.referredName || "someone you invited");
    const greeting = safeInfluencer ? `Good news, ${safeInfluencer}!` : "Good news!";
    const followUp = canRequestPayout
      ? `<p style="margin:0 0 20px 0;font-size:13px;color:#8d98a6;">You've reached the $${MIN_PAYOUT_USD} minimum -- you can request your payout from your account right now.</p>${ctaButton("Request my payout", `${SITE_URL}/cuenta`)}`
      : `<p style="margin:0 0 4px 0;font-size:13px;color:#8d98a6;">You need $${missingUsd} more to request a payout (minimum $${MIN_PAYOUT_USD}).</p>`;
    const html = emailShell(
      "en",
      `
      <h1 style="margin:0 0 12px 0;font-size:19px;color:#eef1f4;">${greeting}</h1>
      <p style="margin:0 0 4px 0;"><strong>${safeReferred}</strong>, who you invited with your code, just paid for their subscription.</p>
      ${statCallout(`$${totalOwed}`, "Total pending payout")}
      ${followUp}
    `,
      { eyebrow: "Commission earned", preheader: `You earned $${commission} -- total pending payout: $${totalOwed}.` },
    );
    const text = `${greeting}\n\n${params.referredName || "Someone you invited"} paid for their subscription -- you earned $${commission}. Total pending payout: $${totalOwed}. ${canRequestPayout ? `Request your payout at ${SITE_URL}/cuenta.` : `You need $${missingUsd} more to request a payout.`}`;
    return { subject: "You earned a commission -- MIR4Hunter", html, text };
  }

  if (locale === "pt") {
    const safeReferred = escapeHtml(params.referredName || "alguém que você convidou");
    const greeting = safeInfluencer ? `Boas notícias, ${safeInfluencer}!` : "Boas notícias!";
    const followUp = canRequestPayout
      ? `<p style="margin:0 0 20px 0;font-size:13px;color:#8d98a6;">Você já atingiu o mínimo de US$ ${MIN_PAYOUT_USD} -- pode pedir seu pagamento pela sua conta agora mesmo.</p>${ctaButton("Pedir meu pagamento", `${SITE_URL}/cuenta`)}`
      : `<p style="margin:0 0 4px 0;font-size:13px;color:#8d98a6;">Faltam US$ ${missingUsd} pra poder pedir o pagamento (mínimo US$ ${MIN_PAYOUT_USD}).</p>`;
    const html = emailShell(
      "pt",
      `
      <h1 style="margin:0 0 12px 0;font-size:19px;color:#eef1f4;">${greeting}</h1>
      <p style="margin:0 0 4px 0;"><strong>${safeReferred}</strong>, que você convidou com seu código, acabou de pagar a assinatura.</p>
      ${statCallout(`US$ ${totalOwed}`, "Total acumulado pendente")}
      ${followUp}
    `,
      { eyebrow: "Comissão ganha", preheader: `Você ganhou US$ ${commission} -- total pendente: US$ ${totalOwed}.` },
    );
    const text = `${greeting}\n\n${params.referredName || "Alguém que você convidou"} pagou a assinatura -- você ganhou US$ ${commission}. Total pendente: US$ ${totalOwed}. ${canRequestPayout ? `Peça seu pagamento em ${SITE_URL}/cuenta.` : `Faltam US$ ${missingUsd} pra poder pedir o pagamento.`}`;
    return { subject: "Você ganhou uma comissão -- MIR4Hunter", html, text };
  }

  const safeReferred = escapeHtml(params.referredName || "alguien que invitaste");
  const greeting = safeInfluencer ? `¡Buenas noticias, ${safeInfluencer}!` : "¡Buenas noticias!";
  const followUp = canRequestPayout
    ? `<p style="margin:0 0 20px 0;font-size:13px;color:#8d98a6;">Llegaste al mínimo de $${MIN_PAYOUT_USD} -- ya podés pedir tu pago desde tu cuenta.</p>${ctaButton("Pedir mi pago", `${SITE_URL}/cuenta`)}`
    : `<p style="margin:0 0 4px 0;font-size:13px;color:#8d98a6;">Te faltan $${missingUsd} para poder pedir el pago (mínimo $${MIN_PAYOUT_USD}).</p>`;
  const html = emailShell(
    "es",
    `
    <h1 style="margin:0 0 12px 0;font-size:19px;color:#eef1f4;">${greeting}</h1>
    <p style="margin:0 0 4px 0;"><strong>${safeReferred}</strong>, a quien invitaste con tu código, acaba de pagar su suscripción.</p>
    ${statCallout(`$${totalOwed}`, "Acumulado pendiente de cobro")}
    ${followUp}
  `,
    { eyebrow: "Comisión ganada", preheader: `Ganaste $${commission} -- acumulado pendiente: $${totalOwed}.` },
  );
  const text = `${greeting}\n\n${params.referredName || "Alguien que invitaste"} pagó su suscripción -- ganaste $${commission}. Total pendiente de cobro: $${totalOwed}. ${canRequestPayout ? `Pedí tu pago en ${SITE_URL}/cuenta.` : `Te faltan $${missingUsd} para poder pedirlo.`}`;
  return { subject: "Ganaste una comisión -- MIR4Hunter", html, text };
}
