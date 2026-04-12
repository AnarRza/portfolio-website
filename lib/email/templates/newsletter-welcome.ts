/**
 * @file newsletter-welcome.ts
 * @description Post-confirmation welcome email (HTML string) including mandatory unsubscribe footer.
 *
 * WHY: Confirms ACTIVE state and offers one-click unsubscribe (legal + deliverability).
 * HOW: Plain HTML string with escaped dynamic parts.
 * ALTERNATIVES: MJML pipeline (rejected: extra build tooling).
 *
 * @dependencies none
 * @sideEffects none
 */

export type NewsletterWelcomeEmailProps = {
  unsubscribeUrl: string;
  brandName?: string;
};

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderWelcomeEmail(props: NewsletterWelcomeEmailProps): string {
  const brand = esc(props.brandName ?? "Portfolio");
  const u = esc(props.unsubscribeUrl);
  return `<!DOCTYPE html>
<html lang="az">
  <body style="margin:0;font-family:system-ui,-apple-system,Segoe UI,sans-serif;background:#f8fafc;color:#0f172a;padding:32px">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border-radius:12px;padding:28px;border:1px solid #e2e8f0">
            <tr><td style="font-size:20px;font-weight:700">${brand}</td></tr>
            <tr><td style="padding-top:16px;line-height:1.6;font-size:15px">
              Abunəliyiniz təsdiqləndi. Yeniliklər və məzmun paylaşımı üçün təşəkkür edirik.
            </td></tr>
            <tr><td style="padding-top:28px;font-size:12px;color:#64748b;border-top:1px solid #e2e8f0">
              <p style="margin:0 0 8px">Abunəlikdən çıxmaq istəyirsinizsə:</p>
              <a href="${u}" style="color:#6366f1">Abunəlikdən çıx</a>
            </td></tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}
