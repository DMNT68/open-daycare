import { Resend } from "resend";

type SendInvitationEmailInput = {
  to: string;
  code: string;
  childName: string;
};

type SendInvitationEmailResult = {
  ok: boolean;
  error?: string;
};

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function getRequiredEnv(name: string): string | null {
  const value = process.env[name]?.trim();
  return value ? value : null;
}

export async function sendInvitationEmail({
  to,
  code,
  childName,
}: SendInvitationEmailInput): Promise<SendInvitationEmailResult> {
  const apiKey = getRequiredEnv("RESEND_API_KEY");
  const fromEmail = getRequiredEnv("RESEND_FROM_EMAIL");
  const appBaseUrl = getRequiredEnv("APP_BASE_URL");

  if (!apiKey || !fromEmail || !appBaseUrl) {
    return {
      ok: false,
      error: "La configuración de correo no está completa. Revisá las variables de entorno.",
    };
  }

  const activationUrl = new URL("/activate-account", appBaseUrl);
  activationUrl.searchParams.set("code", code);
  activationUrl.searchParams.set("email", to);

  const safeChildName = escapeHtml(childName);
  const safeCode = escapeHtml(code);
  const safeUrl = escapeHtml(activationUrl.toString());

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from: fromEmail,
    to,
    subject: `Te invitaron a Open Daycare para ver a ${childName}`,
    html: `
      <div style="margin:0;padding:32px 16px;background:#FBF4EC;font-family:Arial,Helvetica,sans-serif;color:#3F362E;">
        <div style="max-width:520px;margin:0 auto;background:#FFFDF9;border:1px solid #ECE0D0;border-radius:24px;overflow:hidden;">
          <div style="padding:28px 28px 20px;background:linear-gradient(180deg,#F6EBDD,#FBF4EC);border-bottom:1px solid #ECE0D0;">
            <p style="margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:1px;color:#94887B;text-transform:uppercase;">Open Daycare</p>
            <h1 style="margin:0;font-size:28px;line-height:1.2;color:#3F362E;">Te invitaron a vincularte con ${safeChildName}</h1>
          </div>
          <div style="padding:28px;">
            <p style="margin:0 0 18px;font-size:16px;line-height:1.6;color:#6E6359;">
              Usá este código para activar tu cuenta y ver el feed de <strong style="color:#3F362E;">${safeChildName}</strong>.
            </p>
            <div style="margin:0 0 18px;padding:22px;background:#FBF1D6;border:1.5px dashed #E6D08A;border-radius:16px;text-align:center;">
              <p style="margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:1px;color:#A88526;text-transform:uppercase;">Código de invitación</p>
              <p style="margin:0;font-size:36px;font-weight:700;letter-spacing:8px;color:#8A7234;">${safeCode}</p>
              <p style="margin:10px 0 0;font-size:13px;color:#A88526;">Vence en 7 días</p>
            </div>
            <p style="margin:0 0 22px;font-size:15px;line-height:1.6;color:#6E6359;">
              También podés activar tu cuenta desde este enlace:
            </p>
            <p style="margin:0 0 24px;">
              <a href="${safeUrl}" style="display:inline-block;padding:14px 22px;background:#EE8164;color:#FFFFFF;text-decoration:none;border-radius:14px;font-weight:700;font-size:15px;">
                Activar mi cuenta
              </a>
            </p>
            <p style="margin:0;font-size:13px;line-height:1.6;color:#94887B;">
              Si no esperabas este correo, podés ignorarlo.
            </p>
          </div>
        </div>
      </div>
    `,
  });

  if (error) {
    return { ok: false, error: "No se pudo enviar el correo de invitación. Intentá de nuevo." };
  }

  return { ok: true };
}
