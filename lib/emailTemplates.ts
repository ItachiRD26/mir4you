import { SITE_URL } from "@/lib/siteUrl";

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

// Shell comun (logo + pie de pagina) para que los 3 correos se vean consistentes entre si
// y con la marca del sitio -- estilos todos inline a proposito, la mayoria de los
// clientes de correo (Gmail, Outlook) ignoran o directamente borran un <style> en el head.
const FOOTER_BY_LOCALE: Record<EmailLocale, string> = {
  es: "MIR4Hunter no está afiliado a Wemade ni a MIR4. Rastrea datos públicos del marketplace de xdraco.com.",
  en: "MIR4Hunter is not affiliated with Wemade or MIR4. It tracks public data from the xdraco.com marketplace.",
  pt: "MIR4Hunter não é afiliado à Wemade nem à MIR4. Rastreia dados públicos do marketplace xdraco.com.",
};

function emailShell(locale: EmailLocale, bodyHtml: string): string {
  return `<!doctype html>
<html lang="${locale}">
  <head><meta charset="utf-8" /></head>
  <body style="margin:0;padding:0;background-color:#070a0d;font-family:Arial,Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#070a0d;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" style="max-width:480px;background-color:#101620;border:1px solid #232c38;border-radius:12px;">
            <tr>
              <td style="padding:28px 28px 4px 28px;">
                <span style="font-size:20px;font-weight:700;color:#eef1f4;">MIR4</span><span style="font-size:20px;font-weight:700;color:#facc15;">HUNTER</span>
              </td>
            </tr>
            <tr>
              <td style="padding:12px 28px 28px 28px;color:#eef1f4;font-size:14px;line-height:1.6;">
                ${bodyHtml}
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
  return `<a href="${href}" style="display:inline-block;background-color:#f2a949;color:#1a1206;font-weight:600;padding:10px 22px;border-radius:999px;text-decoration:none;font-size:14px;margin-top:4px;">${escapeHtml(label)}</a>`;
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

function matchRowHtml(m: AlertMatchSummary): string {
  const clase = CLASS_NAMES[m.clase] ?? "?";
  return `
    <tr>
      <td style="padding:10px 0;border-top:1px solid #232c38;font-size:13px;">
        <a href="${m.url}" style="color:#eef1f4;text-decoration:none;font-weight:600;">Nv.${m.nivel} ${escapeHtml(clase)}</a>
        <span style="color:#8d98a6;"> -- ${escapeHtml(m.servidor)} -- Poder ${m.poder.toLocaleString("en-US")} -- $${m.precio_usd.toFixed(2)}</span>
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
    const html = emailShell("en", `
      <h1 style="margin:0 0 12px 0;font-size:18px;color:#eef1f4;">${greeting}</h1>
      <p style="margin:0 0 12px 0;">Your alert <strong>"${safeAlertName}"</strong> just found <strong style="color:#f2a949;">${params.matches.length}</strong> new ${plural} matching what you're looking for.</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rowsHtml}</table>
      <div style="margin-top:18px;">${ctaButton("Manage my alerts", `${SITE_URL}/alertas`)}</div>
    `);
    const text = `${greeting}\n\nYour alert "${params.alertName}" found ${params.matches.length} new ${plural}:\n\n${rowsText}\n\nManage your alerts: ${SITE_URL}/alertas`;
    return { subject: `${params.matches.length} new match for "${params.alertName}" -- MIR4Hunter`, html, text };
  }

  if (locale === "pt") {
    const greeting = safeName ? `Olá, ${safeName}!` : "Olá!";
    const html = emailShell("pt", `
      <h1 style="margin:0 0 12px 0;font-size:18px;color:#eef1f4;">${greeting}</h1>
      <p style="margin:0 0 12px 0;">Sua alerta <strong>"${safeAlertName}"</strong> encontrou <strong style="color:#f2a949;">${params.matches.length}</strong> conta(s) nova(s) que combinam com o que você procura.</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rowsHtml}</table>
      <div style="margin-top:18px;">${ctaButton("Gerenciar minhas alertas", `${SITE_URL}/alertas`)}</div>
    `);
    const text = `${greeting}\n\nSua alerta "${params.alertName}" encontrou ${params.matches.length} conta(s) nova(s):\n\n${rowsText}\n\nGerencie suas alertas: ${SITE_URL}/alertas`;
    return { subject: `${params.matches.length} conta(s) nova(s) para "${params.alertName}" -- MIR4Hunter`, html, text };
  }

  const greeting = safeName ? `¡Hola, ${safeName}!` : "¡Hola!";
  const html = emailShell("es", `
    <h1 style="margin:0 0 12px 0;font-size:18px;color:#eef1f4;">${greeting}</h1>
    <p style="margin:0 0 12px 0;">Tu alerta <strong>"${safeAlertName}"</strong> encontró <strong style="color:#f2a949;">${params.matches.length}</strong> cuenta(s) nueva(s) que matchean lo que buscabas.</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rowsHtml}</table>
    <div style="margin-top:18px;">${ctaButton("Gestionar mis alertas", `${SITE_URL}/alertas`)}</div>
  `);
  const text = `${greeting}\n\nTu alerta "${params.alertName}" encontró ${params.matches.length} cuenta(s) nueva(s):\n\n${rowsText}\n\nGestioná tus alertas: ${SITE_URL}/alertas`;
  return { subject: `${params.matches.length} cuenta(s) nueva(s) para "${params.alertName}" -- MIR4Hunter`, html, text };
}

export function welcomeEmail(name: string, locale: EmailLocale = "es"): EmailContent {
  const safeName = escapeHtml(name || "");

  if (locale === "en") {
    const greeting = safeName ? `Hi, ${safeName}!` : "Hi!";
    const html = emailShell("en", `
      <h1 style="margin:0 0 12px 0;font-size:18px;color:#eef1f4;">${greeting}</h1>
      <p style="margin:0 0 16px 0;">Thanks for creating your MIR4Hunter account. We scan the MIR4 marketplace on xdraco.com around the clock, so you'll know the moment the account you're looking for shows up.</p>
      <p style="margin:0 0 20px 0;">To start searching, activate your subscription from your account -- paid 100% in crypto, no card needed.</p>
      ${ctaButton("Activate my account", `${SITE_URL}/cuenta`)}
    `);
    const text = `${greeting}\n\nThanks for creating your MIR4Hunter account. To start searching, activate your subscription at ${SITE_URL}/cuenta`;
    return { subject: "Welcome to MIR4Hunter", html, text };
  }

  if (locale === "pt") {
    const greeting = safeName ? `Olá, ${safeName}!` : "Olá!";
    const html = emailShell("pt", `
      <h1 style="margin:0 0 12px 0;font-size:18px;color:#eef1f4;">${greeting}</h1>
      <p style="margin:0 0 16px 0;">Obrigado por criar sua conta no MIR4Hunter. Escaneamos o marketplace do MIR4 na xdraco.com sem parar, para você saber assim que a conta que procura aparecer.</p>
      <p style="margin:0 0 20px 0;">Para começar a buscar, ative sua assinatura na sua conta -- pago 100% em cripto, sem cartão.</p>
      ${ctaButton("Ativar minha conta", `${SITE_URL}/cuenta`)}
    `);
    const text = `${greeting}\n\nObrigado por criar sua conta no MIR4Hunter. Para começar a buscar, ative sua assinatura em ${SITE_URL}/cuenta`;
    return { subject: "Bem-vindo ao MIR4Hunter", html, text };
  }

  const greeting = safeName ? `¡Hola, ${safeName}!` : "¡Hola!";
  const html = emailShell("es", `
    <h1 style="margin:0 0 12px 0;font-size:18px;color:#eef1f4;">${greeting}</h1>
    <p style="margin:0 0 16px 0;">Gracias por crear tu cuenta en MIR4Hunter. Escaneamos el marketplace de MIR4 en xdraco.com sin parar, así te enterás apenas aparece la cuenta que buscás.</p>
    <p style="margin:0 0 20px 0;">Para empezar a buscar, activá tu suscripción desde tu cuenta -- se paga 100% en cripto, sin tarjeta.</p>
    ${ctaButton("Activar mi cuenta", `${SITE_URL}/cuenta`)}
  `);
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
    const html = emailShell("en", `
      <h1 style="margin:0 0 12px 0;font-size:18px;color:#eef1f4;">${greeting}</h1>
      <p style="margin:0 0 16px 0;">We got a request to reset your MIR4Hunter password. Tap the button below to choose a new one.</p>
      ${ctaButton("Reset my password", params.resetLink)}
      <p style="margin:20px 0 0 0;font-size:12px;color:#8d98a6;">If you didn't ask for this, you can safely ignore this email -- your password won't change.</p>
    `);
    const text = `${greeting}\n\nReset your MIR4Hunter password: ${params.resetLink}\n\nIf you didn't ask for this, ignore this email.`;
    return { subject: "Reset your password -- MIR4Hunter", html, text };
  }

  if (locale === "pt") {
    const greeting = safeName ? `Olá, ${safeName}!` : "Olá!";
    const html = emailShell("pt", `
      <h1 style="margin:0 0 12px 0;font-size:18px;color:#eef1f4;">${greeting}</h1>
      <p style="margin:0 0 16px 0;">Recebemos um pedido para redefinir sua senha do MIR4Hunter. Toque no botão abaixo para escolher uma nova.</p>
      ${ctaButton("Redefinir minha senha", params.resetLink)}
      <p style="margin:20px 0 0 0;font-size:12px;color:#8d98a6;">Se você não pediu isso, pode ignorar este email -- sua senha não vai mudar.</p>
    `);
    const text = `${greeting}\n\nRedefina sua senha do MIR4Hunter: ${params.resetLink}\n\nSe você não pediu isso, ignore este email.`;
    return { subject: "Redefina sua senha -- MIR4Hunter", html, text };
  }

  const greeting = safeName ? `¡Hola, ${safeName}!` : "¡Hola!";
  const html = emailShell("es", `
    <h1 style="margin:0 0 12px 0;font-size:18px;color:#eef1f4;">${greeting}</h1>
    <p style="margin:0 0 16px 0;">Recibimos un pedido para resetear tu contraseña de MIR4Hunter. Tocá el botón de abajo para elegir una nueva.</p>
    ${ctaButton("Resetear mi contraseña", params.resetLink)}
    <p style="margin:20px 0 0 0;font-size:12px;color:#8d98a6;">Si no pediste esto, podés ignorar este correo -- tu contraseña no va a cambiar.</p>
  `);
  const text = `${greeting}\n\nReseteá tu contraseña de MIR4Hunter: ${params.resetLink}\n\nSi no pediste esto, ignorá este correo.`;
  return { subject: "Reseteá tu contraseña -- MIR4Hunter", html, text };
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
    const html = emailShell("en", `
      <h1 style="margin:0 0 12px 0;font-size:18px;color:#eef1f4;">${greeting}</h1>
      <p style="margin:0 0 16px 0;">We received your <strong style="color:#f2a949;">$${amount}</strong> payment and your MIR4Hunter subscription is now active.</p>
      <p style="margin:0 0 20px 0;">Your access runs through <strong>${periodEndStr}</strong>. Since it's a crypto payment, it doesn't auto-renew -- when that date gets close, come back to your account to renew.</p>
      ${ctaButton("Go search accounts", `${SITE_URL}/dashboard`)}
    `);
    const text = `${greeting}\n\nWe received your $${amount} payment. Your access runs through ${periodEndStr}. Go to ${SITE_URL}/dashboard to search.`;
    return { subject: "Your payment is in -- MIR4Hunter", html, text };
  }

  if (locale === "pt") {
    const greeting = safeName ? `Obrigado, ${safeName}!` : "Obrigado!";
    const periodEndStr = params.periodEnd.toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
    const html = emailShell("pt", `
      <h1 style="margin:0 0 12px 0;font-size:18px;color:#eef1f4;">${greeting}</h1>
      <p style="margin:0 0 16px 0;">Recebemos seu pagamento de <strong style="color:#f2a949;">US$ ${amount}</strong> e sua assinatura do MIR4Hunter já está ativa.</p>
      <p style="margin:0 0 20px 0;">Seu acesso vale até <strong>${periodEndStr}</strong>. Como é um pagamento em cripto, não renova automaticamente -- quando essa data estiver chegando, volte à sua conta para renovar.</p>
      ${ctaButton("Buscar contas", `${SITE_URL}/dashboard`)}
    `);
    const text = `${greeting}\n\nRecebemos seu pagamento de US$ ${amount}. Seu acesso vale até ${periodEndStr}. Acesse ${SITE_URL}/dashboard para buscar.`;
    return { subject: "Seu pagamento foi confirmado -- MIR4Hunter", html, text };
  }

  const greeting = safeName ? `¡Gracias, ${safeName}!` : "¡Gracias!";
  const periodEndStr = params.periodEnd.toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
  const html = emailShell("es", `
    <h1 style="margin:0 0 12px 0;font-size:18px;color:#eef1f4;">${greeting}</h1>
    <p style="margin:0 0 16px 0;">Recibimos tu pago de <strong style="color:#f2a949;">$${amount}</strong> y tu suscripción a MIR4Hunter ya está activa.</p>
    <p style="margin:0 0 20px 0;">Tu acceso dura hasta el <strong>${periodEndStr}</strong>. Como es un pago en cripto, no se renueva solo -- cuando se acerque la fecha, volvé a tu cuenta para renovar.</p>
    ${ctaButton("Ir a buscar cuentas", `${SITE_URL}/dashboard`)}
  `);
  const text = `${greeting}\n\nRecibimos tu pago de $${amount}. Tu acceso dura hasta el ${periodEndStr}. Entrá a ${SITE_URL}/dashboard para buscar.`;
  return { subject: "Tu pago se acreditó -- MIR4Hunter", html, text };
}

export function subscriptionExpiredEmail(params: { name: string }, locale: EmailLocale = "es"): EmailContent {
  const safeName = escapeHtml(params.name || "");

  if (locale === "en") {
    const greeting = safeName ? `Hi, ${safeName}!` : "Hi!";
    const html = emailShell("en", `
      <h1 style="margin:0 0 12px 0;font-size:18px;color:#eef1f4;">${greeting}</h1>
      <p style="margin:0 0 16px 0;">Your MIR4Hunter subscription just expired, so searching is paused for now.</p>
      <p style="margin:0 0 20px 0;">Renew whenever you want to keep scanning the marketplace -- it's a crypto payment, so nothing auto-renews or auto-charges you.</p>
      ${ctaButton("Renew my subscription", `${SITE_URL}/cuenta`)}
    `);
    const text = `${greeting}\n\nYour MIR4Hunter subscription just expired. Renew at ${SITE_URL}/cuenta to keep searching.`;
    return { subject: "Your subscription expired -- MIR4Hunter", html, text };
  }

  if (locale === "pt") {
    const greeting = safeName ? `Olá, ${safeName}!` : "Olá!";
    const html = emailShell("pt", `
      <h1 style="margin:0 0 12px 0;font-size:18px;color:#eef1f4;">${greeting}</h1>
      <p style="margin:0 0 16px 0;">Sua assinatura do MIR4Hunter venceu, então as buscas ficam pausadas por agora.</p>
      <p style="margin:0 0 20px 0;">Renove quando quiser continuar escaneando o marketplace -- é um pagamento em cripto, não renova nem cobra automaticamente.</p>
      ${ctaButton("Renovar minha assinatura", `${SITE_URL}/cuenta`)}
    `);
    const text = `${greeting}\n\nSua assinatura do MIR4Hunter venceu. Renove em ${SITE_URL}/cuenta para continuar buscando.`;
    return { subject: "Sua assinatura venceu -- MIR4Hunter", html, text };
  }

  const greeting = safeName ? `¡Hola, ${safeName}!` : "¡Hola!";
  const html = emailShell("es", `
    <h1 style="margin:0 0 12px 0;font-size:18px;color:#eef1f4;">${greeting}</h1>
    <p style="margin:0 0 16px 0;">Tu suscripción a MIR4Hunter venció, así que las búsquedas quedan pausadas por ahora.</p>
    <p style="margin:0 0 20px 0;">Renová cuando quieras seguir escaneando el marketplace -- es un pago en cripto, no se renueva ni te cobra solo.</p>
    ${ctaButton("Renovar mi suscripción", `${SITE_URL}/cuenta`)}
  `);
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

  if (locale === "en") {
    const safeReferred = escapeHtml(params.referredName || "someone you invited");
    const greeting = safeInfluencer ? `Good news, ${safeInfluencer}!` : "Good news!";
    const html = emailShell("en", `
      <h1 style="margin:0 0 12px 0;font-size:18px;color:#eef1f4;">${greeting}</h1>
      <p style="margin:0 0 16px 0;"><strong>${safeReferred}</strong>, who you invited with your code, just paid for their subscription -- you earned <strong style="color:#f2a949;">$${commission}</strong> in commission.</p>
      <p style="margin:0 0 20px 0;">You now have <strong style="color:#f2a949;">$${totalOwed}</strong> total pending payout. We'll reach out to arrange payment.</p>
    `);
    const text = `${greeting}\n\n${params.referredName || "Someone you invited"} paid for their subscription -- you earned $${commission}. Total pending payout: $${totalOwed}.`;
    return { subject: "You earned a commission -- MIR4Hunter", html, text };
  }

  if (locale === "pt") {
    const safeReferred = escapeHtml(params.referredName || "alguém que você convidou");
    const greeting = safeInfluencer ? `Boas notícias, ${safeInfluencer}!` : "Boas notícias!";
    const html = emailShell("pt", `
      <h1 style="margin:0 0 12px 0;font-size:18px;color:#eef1f4;">${greeting}</h1>
      <p style="margin:0 0 16px 0;"><strong>${safeReferred}</strong>, que você convidou com seu código, acabou de pagar a assinatura -- você ganhou <strong style="color:#f2a949;">US$ ${commission}</strong> de comissão.</p>
      <p style="margin:0 0 20px 0;">No total você tem <strong style="color:#f2a949;">US$ ${totalOwed}</strong> acumulados pendentes de pagamento. Vamos entrar em contato para combinar o pagamento.</p>
    `);
    const text = `${greeting}\n\n${params.referredName || "Alguém que você convidou"} pagou a assinatura -- você ganhou US$ ${commission}. Total pendente: US$ ${totalOwed}.`;
    return { subject: "Você ganhou uma comissão -- MIR4Hunter", html, text };
  }

  const safeReferred = escapeHtml(params.referredName || "alguien que invitaste");
  const greeting = safeInfluencer ? `¡Buenas noticias, ${safeInfluencer}!` : "¡Buenas noticias!";
  const html = emailShell("es", `
    <h1 style="margin:0 0 12px 0;font-size:18px;color:#eef1f4;">${greeting}</h1>
    <p style="margin:0 0 16px 0;"><strong>${safeReferred}</strong>, a quien invitaste con tu código, acaba de pagar su suscripción -- ganaste <strong style="color:#f2a949;">$${commission}</strong> de comisión.</p>
    <p style="margin:0 0 20px 0;">En total tenés <strong style="color:#f2a949;">$${totalOwed}</strong> acumulados pendientes de cobro. Nos vamos a poner en contacto para coordinar el pago.</p>
  `);
  const text = `${greeting}\n\n${params.referredName || "Alguien que invitaste"} pagó su suscripción -- ganaste $${commission}. Total pendiente de cobro: $${totalOwed}.`;
  return { subject: "Ganaste una comisión -- MIR4Hunter", html, text };
}
