/**
 * @file recaptcha.ts
 * @description Optional Google reCAPTCHA v3 server verification.
 *
 * WHY: When `RECAPTCHA_SECRET` is set, verify tokens from the browser widget.
 * HOW: POST `https://www.google.com/recaptcha/api/siteverify` with `secret` + `response`.
 * ALTERNATIVES: Cloudflare Turnstile (rejected: user asked reCAPTCHA v3).
 *
 * @dependencies none (fetch)
 * @sideEffects network call to Google
 */

export async function verifyRecaptchaV3(
  token: string | undefined,
  remoteIp?: string,
): Promise<{ ok: boolean; skipped: boolean }> {
  const secret = process.env.RECAPTCHA_SECRET;
  if (!secret) {
    return { ok: true, skipped: true };
  }
  // Secret is set but visitor did not submit a token (legacy forms) — allow; verify only when token exists.
  if (!token || token.length < 10) {
    return { ok: true, skipped: true };
  }

  try {
    const body = new URLSearchParams();
    body.set("secret", secret);
    body.set("response", token);
    if (remoteIp) body.set("remoteip", remoteIp);

    const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    const json = (await res.json()) as {
      success?: boolean;
      score?: number;
      action?: string;
    };
    if (!json.success) {
      return { ok: false, skipped: false };
    }
    const score = typeof json.score === "number" ? json.score : 0;
    if (score < 0.5) {
      return { ok: false, skipped: false };
    }
    return { ok: true, skipped: false };
  } catch {
    return { ok: false, skipped: false };
  }
}
