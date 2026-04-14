/**
 * @file password-reset.ts
 * @description HTML email for admin password reset (plain string, no react-dom/server).
 */

export type PasswordResetEmailProps = {
  resetUrl: string;
  brandName?: string;
  validHours: number;
};

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderPasswordResetEmail(props: PasswordResetEmailProps): string {
  const brand = esc(props.brandName ?? "Admin Panel");
  const url = esc(props.resetUrl);
  return `<!DOCTYPE html>
<html lang="az">
  <body style="margin:0;font-family:system-ui,-apple-system,Segoe UI,sans-serif;background:#0f172a;color:#e2e8f0;padding:32px">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;background:#1e293b;border-radius:12px;padding:28px">
            <tr><td style="font-size:20px;font-weight:700">${brand}</td></tr>
            <tr><td style="padding-top:16px;line-height:1.6;font-size:15px">
              Şifrə sıfırlama sorğusu alındı. Aşağıdakı düyməyə klikləyərək yeni şifrə təyin edin.
            </td></tr>
            <tr><td style="padding-top:24px" align="center">
              <a href="${url}" style="display:inline-block;background:#6366f1;color:#fff;text-decoration:none;font-weight:700;padding:16px 32px;border-radius:10px;font-size:17px">
                Şifrəni Sıfırla
              </a>
            </td></tr>
            <tr><td style="padding-top:20px;line-height:1.6;font-size:13px;color:#94a3b8">
              Bu link ${props.validHours} saat ərzində etibarlıdır. Əgər bu sorğunu siz göndərməmisinizsə, bu məktuba əhəmiyyət verməyin — hesabınız dəyişməyəcək.
            </td></tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}
