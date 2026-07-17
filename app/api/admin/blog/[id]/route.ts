

import { NextRequest, NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import { blogPostToLegacyApi } from "@/lib/mappers/blog-api";
import { blogService, DuplicateSlugError } from "@/lib/services/blog.service";

export const runtime = "nodejs";

function adminClientIp(request: NextRequest): string | undefined {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined;
}

function normalizeAdminBlogWriteBody(
  raw: Record<string, unknown>,
): Record<string, unknown> {
  if (raw.seoMeta && !raw.seo) {
    return { ...raw, seo: raw.seoMeta };
  }
  return raw;
}

function isPrismaNotFound(e: unknown): boolean {
  return (
    e !== null &&
    typeof e === "object" &&
    "code" in e &&
    (e as { code: string }).code === "P2025"
  );
}

async function handlePUT(
  request: NextRequest,
  context: { params: { id: string } },
) {
  try {
    const session = await getSession(request);
    if (!session?.adminId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const body = normalizeAdminBlogWriteBody(
      (await request.json()) as Record<string, unknown>,
    );
    const post = await blogService.updatePost(
      context.params.id,
      body,
      session.adminId,
      adminClientIp(request),
    );
    return NextResponse.json({
      success: true,
      post: blogPostToLegacyApi(post),
    });
  } catch (error) {
    if (error instanceof DuplicateSlugError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    if (error instanceof Error && error.message === "NOT_FOUND") {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }
    if (error instanceof Error && error.message === "Missing post id") {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }
    if (error instanceof Error && error.message === "Invalid blog payload") {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }
    console.error("Failed to update blog post:", error);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}

async function handleDELETE(
  request: NextRequest,
  context: { params: { id: string } },
) {
  try {
    const session = await getSession(request);
    if (!session?.adminId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    await blogService.deletePost(
      context.params.id,
      session.adminId,
      adminClientIp(request),
    );
    return NextResponse.json({ success: true });
  } catch (error) {
    if (isPrismaNotFound(error)) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }
    console.error("Failed to delete blog post:", error);
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}

export const PUT = requireAdmin(requirePermission("blog", "update")(handlePUT));
export const DELETE = requireAdmin(requirePermission("blog", "delete")(handleDELETE));
