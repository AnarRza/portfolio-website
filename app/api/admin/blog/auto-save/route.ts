// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Frequent draft checkpoints from TipTap without full `parseLegacyBlogWrite` validation.
// ⚡ WHY THIS APPROACH: Partial Prisma `update` on whitelisted JSON columns only.
// 🔄 ALTERNATIVES: Debounced full PUT (rejected: slug/meta validation noise on half-written posts).
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { NextRequest, NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import { blogService } from "@/lib/services/blog.service";

export const runtime = "nodejs";

function adminClientIp(request: NextRequest): string | undefined {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined;
}

async function handlePOST(request: NextRequest) {
  try {
    const session = await getSession(request);
    if (!session?.adminId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const body = (await request.json()) as Record<string, unknown>;
    const id = typeof body.id === "string" ? body.id : "";
    if (!id) {
      return NextResponse.json({ error: "id required" }, { status: 400 });
    }
    const { savedAt } = await blogService.autoSaveDraft(
      id,
      body,
      session.adminId,
      adminClientIp(request),
    );
    return NextResponse.json({ saved: true, savedAt });
  } catch (error) {
    if (error instanceof Error && error.message === "NOT_FOUND") {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }
    console.error("Auto-save failed:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export const POST = requireAdmin(requirePermission("blog", "create")(handlePOST));
