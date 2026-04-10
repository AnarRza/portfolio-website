// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Run fast unit/integration tests for auth, env, and Route Handlers outside the Next.js dev server.
// ⚡ WHY THIS APPROACH: Vitest + Node env matches server route code; `@` alias mirrors `tsconfig` paths.
// 🔄 ALTERNATIVES: Jest + next/jest (rejected: heavier config for App Router 14); Playwright-only (rejected: slower for logic tests).
// ⚠️  TRADEOFFS: No full RSC rendering here — use Playwright later for true E2E.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import path from "path";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "node",
    globals: false,
    setupFiles: ["./test/setup.ts"],
    include: ["tests/**/*.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
    },
    poolOptions: {
      threads: {
        singleThread: true,
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./"),
    },
  },
});
