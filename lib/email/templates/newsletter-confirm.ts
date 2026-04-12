/**
 * @file newsletter-confirm.ts
 * @description HTML string template for double opt-in confirmation email (no React server render).
 *
 * WHY: Keeps email rendering free of `react-dom/server` per project constraint.
 * HOW: Interpolate escaped URLs and copy into a single HTML document string.
 * ALTERNATIVES: React Email (rejected: would pull react-dom/server patterns).
 *
 * @dependencies none
 * @sideEffects none
 */

export type NewsletterConfirmEmailProps = {
  confirmUrl: string;
  brandName?: string;
  expiresHours: number;
};

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderConfirmEmail(props: NewsletterConfirmEmailProps): string {
  const brand = esc(props.brandName ?? "Portfolio");
  const url = esc(props.confirmUrl);
  return `<!DOCTYPE html>
<html lang="az">
  <body style="margin:0;font-family:system-ui,-apple-system,Segoe UI,sans-serif;background:#0f172a;color:#e2e8f0;padding:32px">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;background:#1e293b;border-radius:12px;padding:28px">
            <tr><td style="font-size:20px;font-weight:700">${brand}</td></tr>
            <tr><td style="padding-top:16px;line-height:1.6;font-size:15px">
              Abunəliyinizi təsdiqləmək üçün aşağıdakı düyməyə klikləyin.
            </td></tr>
            <tr><td style="padding-top:24px" align="center">
              <a href="${url}" style="display:inline-block;background:#6366f1;color:#fff;text-decoration:none;font-weight:600;padding:14px 28px;border-radius:10px;font-size:16px">
                Təsdiqlə
              </a>
            </td></tr>
            <tr><td style="padding-top:20px;line-height:1.6;font-size:13px;color:#94a3b8">
              Bu link ${props.expiresHours} saat ərzində etibarlıdır. Əgər siz bu əməliyyatı etməmisinizsə, bu mesajı nəzərə almayın.
            </td></tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}
