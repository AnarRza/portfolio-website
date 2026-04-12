/**
 * @file lib/email.ts
 * @description Resend-backed outbound email: single send and batch send (max 100 per HTTP call per Resend API).
 *
 * WHY: Newsletter campaigns need `/emails/batch` with throttling between chunks in the service layer.
 * HOW: `fetch` to Resend REST; `NEWSLETTER_FROM_EMAIL` overrides default `EMAIL_FROM` when set.
 * ALTERNATIVES: Official `resend` SDK (rejected: minimal deps, fetch is enough).
 *
 * @dependencies none (env via process.env)
 * @sideEffects outbound HTTP to Resend
 */

export type ResendTag = { name: string; value: string };

export type EmailPayload = {
  to: string;
  subject: string;
  html: string;
  from?: string;
  tags?: ResendTag[];
};

export const RESEND_BATCH_MAX = 100;

function defaultFrom(): string {
  return (
    process.env.NEWSLETTER_FROM_EMAIL ??
    process.env.EMAIL_FROM ??
    "noreply@portfolio.dev"
  );
}

export async function sendEmail(payload: EmailPayload): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.log("[Email] RESEND_API_KEY not set. Email not sent:", payload.subject);
    return false;
  }

  try {
    const body: Record<string, unknown> = {
      from: payload.from ?? defaultFrom(),
      to: payload.to,
      subject: payload.subject,
      html: payload.html,
    };
    if (payload.tags?.length) {
      body.tags = payload.tags;
    }
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    return res.ok;
  } catch (err) {
    console.error("[Email] Failed to send:", err);
    return false;
  }
}

export async function sendEmailBatch(
  items: EmailPayload[],
): Promise<{ ok: boolean; status?: number }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (items.length === 0) return { ok: true };
  if (items.length > RESEND_BATCH_MAX) {
    return { ok: false, status: 400 };
  }

  if (!apiKey) {
    console.log("[Email] RESEND_API_KEY not set. Batch not sent.");
    return { ok: false, status: 503 };
  }

  try {
    const res = await fetch("https://api.resend.com/emails/batch", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(
        items.map((payload) => {
          const o: Record<string, unknown> = {
            from: payload.from ?? defaultFrom(),
            to: payload.to,
            subject: payload.subject,
            html: payload.html,
          };
          if (payload.tags?.length) {
            o.tags = payload.tags;
          }
          return o;
        }),
      ),
    });
    return { ok: res.ok, status: res.status };
  } catch (err) {
    console.error("[Email] Batch failed:", err);
    return { ok: false, status: 500 };
  }
}

export async function notifySubscribers(
  title: string,
  excerpt: string,
  url: string,
  locale?: string,
): Promise<void> {
  void title;
  void excerpt;
  void url;
  void locale;
}
