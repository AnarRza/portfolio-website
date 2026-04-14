// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Central, fail-fast validation of server secrets and URLs so we never run with weak or missing config (silent undefined caused the old auth bypasses).
// ⚡ WHY THIS APPROACH: Zod parses once on first `env.*` access; `parseServerEnv` is pure for unit tests without double-evaluating `process.env`.
// 🔄 ALTERNATIVES: dotenv-flow + manual checks (rejected: no schema); envalid (rejected: one more dep; Zod already in stack).
// ⚠️  TRADEOFFS: Any import that reads `env.*` triggers validation — invalid deploys crash on first request (intentional).
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { z } from "zod";

const optionalUrl = z.preprocess(
  (v) => (v === "" || v === undefined ? undefined : v),
  z.string().url().optional(),
);

const optionalNonEmpty = z.preprocess(
  (v) => (v === "" || v === undefined ? undefined : v),
  z.string().min(1).optional(),
);

const optionalTotpSecret = z.preprocess(
  (v) => (v === "" || v === undefined ? undefined : v),
  z.string().min(32, "TOTP_SECRET must be at least 32 characters when set").optional(),
);

const serverEnvSchema = z.object({
  SESSION_SECRET: z
    .string()
    .min(32, "SESSION_SECRET must be at least 32 characters (iron-session requirement)"),
  ADMIN_USERNAME: z.string().min(1, "ADMIN_USERNAME is required"),
  ADMIN_PASSWORD: z.string().min(1, "ADMIN_PASSWORD is required"),
  NEXT_PUBLIC_SITE_URL: z.string().url("NEXT_PUBLIC_SITE_URL must be a valid absolute URL"),
  REVALIDATE_SECRET: z
    .string()
    .min(32, "REVALIDATE_SECRET must be at least 32 characters"),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  RESEND_API_KEY: z.string().optional(),
  /** Supabase project URL (public); required for admin Media Library uploads when using Storage. */
  NEXT_PUBLIC_SUPABASE_URL: optionalUrl,
  /** Service role key (server only); never expose to the client. */
  SUPABASE_SERVICE_ROLE_KEY: optionalNonEmpty,
  /** Resend Svix signing secret (`whsec_...`) for `/api/webhooks/resend`. */
  RESEND_WEBHOOK_SECRET: optionalNonEmpty,
  /** From address for newsletter & campaigns (falls back to `EMAIL_FROM`). */
  NEWSLETTER_FROM_EMAIL: optionalNonEmpty,
  /** Double opt-in token lifetime in hours (default 24 in app logic if unset). */
  NEWSLETTER_CONFIRM_EXPIRES_HOURS: z.coerce.number().int().min(1).max(168).optional(),
  /** AES key material for TOTP seed encryption + otplib secret (min 32). Optional until 2FA is used. */
  TOTP_SECRET: optionalTotpSecret,
  /** Public CV PDF download token (`/api/cv?token=...`). */
  PUBLIC_CV_TOKEN: optionalNonEmpty,
  /** Optional pepper for analytics IP hashing (defaults to SESSION_SECRET). */
  ANALYTICS_IP_PEPPER: optionalNonEmpty,
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

/**
 * @description Parses and validates environment variables from an arbitrary source (used in tests with custom objects).
 * @security Ensures secrets meet minimum length before any session or revalidation logic runs.
 * @throws {Error} When validation fails, with a human-readable message (fail-fast).
 */
export function parseServerEnv(
  source: Record<string, string | undefined>
): ServerEnv {
  const parsed = serverEnvSchema.safeParse({
    SESSION_SECRET: source.SESSION_SECRET,
    ADMIN_USERNAME: source.ADMIN_USERNAME,
    ADMIN_PASSWORD: source.ADMIN_PASSWORD,
    NEXT_PUBLIC_SITE_URL: source.NEXT_PUBLIC_SITE_URL,
    REVALIDATE_SECRET: source.REVALIDATE_SECRET,
    NODE_ENV: source.NODE_ENV,
    RESEND_API_KEY: source.RESEND_API_KEY,
    NEXT_PUBLIC_SUPABASE_URL: source.NEXT_PUBLIC_SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY: source.SUPABASE_SERVICE_ROLE_KEY,
    RESEND_WEBHOOK_SECRET: source.RESEND_WEBHOOK_SECRET,
    NEWSLETTER_FROM_EMAIL: source.NEWSLETTER_FROM_EMAIL,
    NEWSLETTER_CONFIRM_EXPIRES_HOURS: source.NEWSLETTER_CONFIRM_EXPIRES_HOURS,
    TOTP_SECRET: source.TOTP_SECRET,
    PUBLIC_CV_TOKEN: source.PUBLIC_CV_TOKEN,
    ANALYTICS_IP_PEPPER: source.ANALYTICS_IP_PEPPER,
  });

  if (!parsed.success) {
    const flat = parsed.error.flatten();
    const fieldErrors = Object.entries(flat.fieldErrors)
      .map(([k, v]) => `${k}: ${(v ?? []).join(", ")}`)
      .join("\n");
    throw new Error(`Invalid environment variables:\n${fieldErrors}`);
  }

  return parsed.data;
}

let cachedEnv: ServerEnv | undefined;

/** @internal Vitest only — clears memoized env between cases that mutate `process.env`. */
export function __resetEnvCacheForTests(): void {
  cachedEnv = undefined;
}

/**
 * @description Lazily parses `process.env` once and caches the result.
 * @security Same guarantees as `parseServerEnv`; avoids parsing before tests set `process.env` when tests only import `parseServerEnv`.
 * @throws {Error} On first access if environment is invalid.
 */
export function getEnv(): ServerEnv {
  if (!cachedEnv) {
    cachedEnv = parseServerEnv(process.env);
  }
  return cachedEnv;
}

/**
 * @description Proxy so callers can use `env.SESSION_SECRET` while keeping lazy validation for testability of `parseServerEnv`.
 */
export const env = new Proxy({} as ServerEnv, {
  get(_target, prop: keyof ServerEnv) {
    return getEnv()[prop];
  },
});
