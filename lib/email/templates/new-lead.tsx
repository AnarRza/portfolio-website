export type NewLeadEmailProps = {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  message: string;
};

export function renderNewLeadEmailHtml(props: NewLeadEmailProps): string {
  const { name, email, phone, company, message } = props;

  const phoneRow = phone
    ? `<p style="margin:8px 0"><strong>Phone:</strong> ${escHtml(phone)}</p>`
    : "";
  const companyRow = company
    ? `<p style="margin:8px 0"><strong>Company:</strong> ${escHtml(company)}</p>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
  <body style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;background:#0f172a;color:#e2e8f0;padding:24px">
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
      <tbody>
        <tr>
          <td>
            <h1 style="font-size:22px;margin:0 0 16px">New lead &mdash; contact form</h1>
            <p style="margin:8px 0"><strong>Name:</strong> ${escHtml(name)}</p>
            <p style="margin:8px 0"><strong>Email:</strong> <a href="mailto:${escAttr(email)}" style="color:#38bdf8;text-decoration:underline">${escHtml(email)}</a></p>
            ${phoneRow}
            ${companyRow}
            <h2 style="font-size:16px;margin:24px 0 8px">Message</h2>
            <pre style="white-space:pre-wrap;font-family:inherit;background:#1e293b;padding:16px;border-radius:8px;margin:0">${escHtml(message)}</pre>
          </td>
        </tr>
      </tbody>
    </table>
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

function escAttr(s: string): string {
  return s.replace(/"/g, "&quot;");
}
