/**
 * @file newsletter-unsubscribed.ts
 * @description Acknowledgement email after unsubscribe (HTML string).
 *
 * WHY: Optional courtesy message; keeps parity with other string templates.
 * HOW: Static HTML with brand interpolation.
 * ALTERNATIVES: Skip email on GET unsubscribe (rejected: spec lists template file).
 *
 * @dependencies none
 * @sideEffects none
 */

export type NewsletterUnsubscribedEmailProps = {
  brandName?: string;
};

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderUnsubscribedEmail(
  props: NewsletterUnsubscribedEmailProps,
): string {
  const brand = esc(props.brandName ?? "Portfolio");
  return `<!DOCTYPE html>
<html lang="az">
  <body style="margin:0;font-family:system-ui,-apple-system,Segoe UI,sans-serif;background:#f8fafc;color:#0f172a;padding:32px">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border-radius:12px;padding:28px;border:1px solid #e2e8f0">
            <tr><td style="font-size:20px;font-weight:700">${brand}</td></tr>
            <tr><td style="padding-top:16px;line-height:1.6;font-size:15px">
              Abunəlikdən çıxdığınız qeydə alındı. İstəsəniz, saytımızdan yenidən abunə ola bilərsiniz.
            </td></tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}
