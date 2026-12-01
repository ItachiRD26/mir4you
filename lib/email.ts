import nodemailer, { type Transporter } from "nodemailer";

// Todos los correos automaticos de la app (confirmaciones de pago, alertas, lo que sea
// que se agregue despues) salen desde noreply@mir4hunter.com -- contact@mir4hunter.com es
// solo la casilla publica de contacto/soporte que aparece en Terminos/Privacidad, nunca
// se usa para mandar nada desde el codigo. Lazy init (igual que lib/firebase/admin.ts)
// para no explotar al importar el modulo si todavia no se cargaron las env vars.
let transporter: Transporter | null = null;

function getTransporter(): Transporter {
  if (transporter) return transporter;

  const host = process.env.ZOHO_SMTP_HOST;
  const port = process.env.ZOHO_SMTP_PORT;
  const user = process.env.ZOHO_SMTP_USER;
  const pass = process.env.ZOHO_SMTP_PASSWORD;
  if (!host || !port || !user || !pass) {
    throw new Error(
      "Faltan variables de entorno de Zoho SMTP (ZOHO_SMTP_HOST/ZOHO_SMTP_PORT/ZOHO_SMTP_USER/ZOHO_SMTP_PASSWORD)",
    );
  }

  transporter = nodemailer.createTransport({
    host,
    port: Number(port),
    secure: Number(port) === 465, // 465 = SSL implicito; 587 (no usado aca) seria STARTTLS
    auth: { user, pass },
  });
  return transporter;
}

export interface SendMailParams {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export async function sendMail(params: SendMailParams): Promise<void> {
  const transport = getTransporter();
  await transport.sendMail({
    from: `"MIR4Hunter" <${process.env.ZOHO_SMTP_USER}>`,
    to: params.to,
    subject: params.subject,
    html: params.html,
    text: params.text,
  });
}
