/**
 * @file newsletter-campaign.ts
 * @description Campaign blast HTML wrapper: injected TipTap body + mandatory unsubscribe + “view in browser”.
 *
 * WHY: Client inbox safety: raw HTML from editor is wrapped with footer controls.
 * HOW: Outer table shell; inner HTML fragment must be trusted (admin-authored).
 * ALTERNATIVES: Sanitize with DOMPurify server-side (deferred: trusted admin content only).
 *
 * @dependencies none
 * @sideEffects none
 */

export type NewsletterCampaignEmailProps = {
  /** Trusted HTML body from editor (already stored). */
  bodyHtml: string;
  unsubscribeUrl: string;
  viewInBrowserUrl?: string;
  previewText?: string;
};

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderCampaignEmail(props: NewsletterCampaignEmailProps): string {
  const u = esc(props.unsubscribeUrl);
  const view = props.viewInBrowserUrl ? esc(props.viewInBrowserUrl) : "";
  const pre = props.previewText
    ? `<div style="display:none;max-height:0;overflow:hidden;mso-hide:all">${esc(
        props.previewText,
      )}</div>`
    : "";
  return `<!DOCTYPE html>
<html lang="und">
  <head><meta charset="utf-8" /></head>
  <body style="margin:0;font-family:system-ui,-apple-system,Segoe UI,sans-serif;background:#f1f5f9;color:#0f172a">
    ${pre}
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:24px 12px">
      <tr>
        <td align="center">
          <table role="presentation" width="640" cellspacing="0" cellpadding="0" style="max-width:640px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0">
            <tr><td style="padding:24px;font-size:15px;line-height:1.7;color:#0f172a">
              ${props.bodyHtml}
            </td></tr>
            <tr><td style="padding:16px 24px 24px;font-size:12px;color:#64748b;border-top:1px solid #e2e8f0">
              ${
                view
                  ? `<p style="margin:0 0 8px"><a href="${view}" style="color:#6366f1">Bu emaili brauzerdə aç</a></p>`
                  : ""
              }
              <p style="margin:0">Abunəlikdən çıxmaq: <a href="${u}" style="color:#6366f1">buraya klikləyin</a></p>
            </td></tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}
