export type ThankYouEmailProps = {
  name: string;
};

export function renderThankYouEmailHtml(props: ThankYouEmailProps): string {
  const first = escHtml(props.name.trim().split(/\s+/)[0] || "there");

  return `<!DOCTYPE html>
<html lang="en">
  <body style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#0f172a;padding:24px">
    <h1 style="font-size:20px;margin:0 0 12px">Thanks, ${first}!</h1>
    <p style="line-height:1.6;margin:0 0 12px">
      We received your message and will get back to you shortly.
    </p>
    <p style="line-height:1.6;margin:0;color:#475569;font-size:14px">
      This is an automated confirmation &mdash; please do not reply if your mailbox blocks
      automated threads.
    </p>
  </body>
</html>`;
}

function escHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
