// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: On-demand ISR/cache busting — dangerous if anonymous (DoS + cache poisoning risk).
// ⚡ WHY THIS APPROACH: `requireAdminOrRevalidateSecret` — browser admins use session; CI uses `x-revalidate-secret` without leaking secret to client bundles.
// 🔄 ALTERNATIVES: Only signed webhook from CMS (rejected: still need manual admin trigger); IP allowlist (rejected: brittle on serverless).
// ⚠️  TRADEOFFS: Operators must rotate `REVALIDATE_SECRET` if leaked — same as any shared HMAC/secret.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//
// Cache poisoning / revalidation DoS (plain language):
// - Attacker triggers revalidate for paths/tags you rely on → forces expensive rebuild storms (DoS).
// - Combined with app bugs, they might coerce serving stale/wrong variant to users (poisoned cache narrative).

import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdminOrRevalidateSecret } from "@/lib/auth/middleware";

/**
 * @description Revalidates Next.js cache entries by path and/or tag.
 * @security Requires staff session OR `x-revalidate-secret` matching env (timing-safe in middleware).
 */
async function handlePOST(request: NextRequest) {
  try {
    const { paths, tags } = await request.json();

    if (paths && Array.isArray(paths)) {
      for (const p of paths) {
        revalidatePath(p);
      }
    }

    if (tags && Array.isArray(tags)) {
      for (const tag of tags) {
        revalidateTag(tag);
      }
    }

    return NextResponse.json({
      revalidated: true,
      now: Date.now(),
      paths: paths || [],
      tags: tags || [],
    });
  } catch (err) {
    console.error("Revalidation error:", err);
    return NextResponse.json(
      { error: "Failed to revalidate" },
      { status: 500 }
    );
  }
}

export const POST = requireAdminOrRevalidateSecret(handlePOST);
