export type NewTestimonialEmailProps = {
  name: string;
  email: string;
  company?: string;
  position?: string;
  rating: number;
  text: string;
  id: string;
};

export function renderNewTestimonialEmailHtml(
  props: NewTestimonialEmailProps,
): string {
  const { name, email, company, position, rating, text, id } = props;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const adminLink = `${siteUrl}/admin/testimonials`;

  const companyRow = company
    ? `<p style="margin:8px 0"><strong>Company:</strong> ${escHtml(company)}</p>`
    : "";
  const positionRow = position
    ? `<p style="margin:8px 0"><strong>Role:</strong> ${escHtml(position)}</p>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
  <body style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;background:#0f172a;color:#e2e8f0;padding:24px">
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
      <tbody>
        <tr>
          <td>
            <h1 style="font-size:22px;margin:0 0 16px">New testimonial submission</h1>
            <p style="margin:8px 0;font-size:13px;opacity:0.85">ID: ${escHtml(id)} &middot; Status: PENDING</p>
            <p style="margin:8px 0"><strong>Name:</strong> ${escHtml(name)}</p>
            <p style="margin:8px 0"><strong>Email:</strong> <a href="mailto:${escAttr(email)}" style="color:#38bdf8;text-decoration:underline">${escHtml(email)}</a></p>
            ${companyRow}
            ${positionRow}
            <p style="margin:8px 0"><strong>Rating:</strong> ${rating} / 5</p>
            <h2 style="font-size:16px;margin:24px 0 8px">Text</h2>
            <pre style="white-space:pre-wrap;font-family:inherit;background:#1e293b;padding:16px;border-radius:8px;margin:0">${escHtml(text)}</pre>
            <p style="margin:24px 0 0">
              <a href="${escAttr(adminLink)}" style="display:inline-block;background:#38bdf8;color:#0f172a;padding:10px 20px;border-radius:6px;text-decoration:none;font-weight:600">Review in Admin</a>
            </p>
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
