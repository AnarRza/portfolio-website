// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Fast publish/unpublish toggle for marketing without re-posting full TipTap JSON.
// ⚡ WHY THIS APPROACH: `togglePublishPost` centralizes audit + `publishedAt` rules.
// 🔄 ALTERNATIVES: Client sends full PUT body (rejected: heavier payload + merge bugs).
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { NextRequest, NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import { requireAdmin } from "@/lib/auth/middleware";
import { blogPostToLegacyApi } from "@/lib/mappers/blog-api";
import { blogService } from "@/lib/services/blog.service";

export const runtime = "nodejs";

function adminClientIp(request: NextRequest): string | undefined {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined;
}

async function handlePATCH(
  request: NextRequest,
  context: { params: { id: string } },
) {
  try {
    const session = await getSession(request);
    if (!session?.adminId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const post = await blogService.togglePublish(
      context.params.id,
      session.adminId,
      adminClientIp(request),
    );
    return NextResponse.json({
      success: true,
      post: blogPostToLegacyApi(post),
    });
  } catch (error) {
    if (error instanceof Error && error.message === "NOT_FOUND") {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }
    console.error("Failed to toggle publish:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export const PATCH = requireAdmin(handlePATCH);
