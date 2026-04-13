/**
 * @file lib/email/templates/team-invite.ts
 * @description Plain HTML string for team invite email (no react-dom/server).
 *
 * WHY: Resend expects HTML; keeps template testable without JSX runtime.
 * HOW: Escape minimal entities for interpolated fields.
 *
 * @dependencies none
 * @sideEffects none
 */

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export type TeamInviteEmailProps = {
  inviteUrl: string;
  roleLabel: string;
  inviterLabel: string;
};

export function renderTeamInviteEmail(props: TeamInviteEmailProps): string {
  const { inviteUrl, roleLabel, inviterLabel } = props;
  return `
<!DOCTYPE html>
<html><body style="font-family:system-ui,sans-serif;line-height:1.5;color:#111">
  <p>${esc(inviterLabel)} sizi admin panelə dəvət edir.</p>
  <p><strong>Rol:</strong> ${esc(roleLabel)}</p>
  <p><a href="${inviteUrl.replace(/"/g, "&quot;")}" style="display:inline-block;padding:12px 20px;background:#4f46e5;color:#fff;text-decoration:none;border-radius:8px">Dəvəti qəbul et</a></p>
  <p style="color:#666;font-size:14px">Link 48 saat ərzində etibarlıdır. Əgər gözləmirdinizsə, bu mesajı nəzərə almayın.</p>
</body></html>`;
}
