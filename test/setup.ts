// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Ensure `getEnv()` / `env.*` first access succeeds in every test file; bootstrap MSW for future HTTP doubles.
// ⚡ WHY THIS APPROACH: Central `process.env` seed avoids duplicating 32+ char secrets; MSW `bypass` avoids breaking undecided fetch calls.
// 🔄 ALTERNATIVES: dotenv-cli per command (rejected: CI would need another wrapper).
// ⚠️  TRADEOFFS: Tests share one env snapshot — use `parseServerEnv({})` for isolated parsing tests.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { afterAll, afterEach, beforeAll } from "vitest";
import { setupServer } from "msw/node";

process.env.SESSION_SECRET = "0".repeat(32);
process.env.ADMIN_USERNAME = "admin";
process.env.ADMIN_PASSWORD = "correct-horse-battery-staple";
process.env.NEXT_PUBLIC_SITE_URL = "https://example.com";
process.env.REVALIDATE_SECRET = "1".repeat(32);
process.env.RESEND_WEBHOOK_SECRET = "whsec_" + "a".repeat(16);
/** Prisma client is imported by many modules; URL is not required to connect until queries run. */
process.env.DATABASE_URL =
  process.env.DATABASE_URL ?? "postgresql://postgres:postgres@127.0.0.1:5432/postgres";
(process.env as Record<string, string | undefined>).NODE_ENV = "test";

export const mswServer = setupServer();

beforeAll(() => {
  mswServer.listen({ onUnhandledRequest: "bypass" });
});

afterEach(() => {
  mswServer.resetHandlers();
});

afterAll(() => {
  mswServer.close();
});
