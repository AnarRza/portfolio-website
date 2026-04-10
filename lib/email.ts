interface EmailPayload {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail(payload: EmailPayload): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.log("[Email] RESEND_API_KEY not set. Email not sent:", payload.subject);
    return false;
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM ?? "noreply@portfolio.dev",
        to: payload.to,
        subject: payload.subject,
        html: payload.html,
      }),
    });
    return res.ok;
  } catch (err) {
    console.error("[Email] Failed to send:", err);
    return false;
  }
}

export async function notifySubscribers(
  title: string,
  excerpt: string,
  url: string,
  locale?: string
): Promise<void> {
  // Placeholder: in production this would fetch subscriber list and send emails
  console.log(`[Email] Would notify subscribers about: ${title} (${locale ?? "az"}) at ${url}`);
}
