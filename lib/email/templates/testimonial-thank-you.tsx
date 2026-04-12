export type TestimonialThankYouEmailProps = {
  name: string;
};

export function renderTestimonialThankYouEmailHtml(
  props: TestimonialThankYouEmailProps,
): string {
  const { name } = props;

  return `<!DOCTYPE html>
<html lang="en">
  <body style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;background:#0f172a;color:#e2e8f0;padding:24px">
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
      <tbody>
        <tr>
          <td>
            <h1 style="font-size:22px;margin:0 0 16px">Thanks, ${escHtml(name)}</h1>
            <p style="margin:12px 0;line-height:1.6">
              We received your testimonial. After moderation it may appear on the
              website. We appreciate you taking the time to share your experience.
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
