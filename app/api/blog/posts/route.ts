// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Public blog reads; mutating methods must not be anonymous (previously anyone could POST/PUT/DELETE).
// ⚡ WHY THIS APPROACH: Export bare `GET`, wrap mutators with `requireAdmin`; persistence via blogService + DB.
// 🔄 ALTERNATIVES: Separate `/api/admin/blog-posts` only (rejected: would require large admin UI refactor now).
// ⚠️  TRADEOFFS: Same URL serves public + admin verbs — ensure CDN caches only GET.
// 🗄️ DATA FLOW: Route → blogService → Repository → DB
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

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

function isPrismaNotFound(e: unknown): boolean {
  return (
    e !== null &&
    typeof e === "object" &&
    "code" in e &&
    (e as { code: string }).code === "P2025"
  );
}

export async function GET(request: NextRequest) {
  try {
    const session = await getSession(request);
    const isStaff = !!session?.adminId && session.role !== "VIEWER";
    const posts = await blogService.listPostsForApiResponse(isStaff);
    return NextResponse.json(posts);
  } catch (error) {
    console.error("Failed to read blog posts:", error);
    return NextResponse.json([], { status: 500 });
  }
}

/**
 * @security Prevents SEO spam / defacement by posting arbitrary posts as your brand.
 */
async function handlePOST(request: NextRequest) {
  try {
    const session = await getSession(request);
    if (!session?.adminId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const body = (await request.json()) as Record<string, unknown>;
    const post = await blogService.upsertPostFromAdminBody(
      body,
      session.adminId,
      true,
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
    if (error instanceof Error && error.message === "Invalid blog payload") {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }
    console.error("Failed to save blog post:", error);
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}

/**
 * @security Stops attackers mutating competitor links or injecting malware into post bodies served from your domain.
 */
async function handlePUT(request: NextRequest) {
  try {
    const session = await getSession(request);
    if (!session?.adminId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const body = (await request.json()) as Record<string, unknown>;
    const post = await blogService.upsertPostFromAdminBody(
      body,
      session.adminId,
      false,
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

/**
 * @security Prevents total content wipe (DELETE all) that would nuke organic traffic overnight.
 */
async function handlePATCH(request: NextRequest) {
  try {
    const session = await getSession(request);
    if (!session?.adminId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const body = (await request.json()) as {
      action?: string;
      ids?: unknown;
    };
    const ids = Array.isArray(body.ids)
      ? body.ids.filter((x): x is string => typeof x === "string" && x.length > 0)
      : [];
    if (!ids.length) {
      return NextResponse.json({ error: "ids required" }, { status: 400 });
    }
    const action = body.action;
    if (action === "publish") {
      await blogService.bulkSetPublished(
        ids,
        true,
        session.adminId,
        adminClientIp(request),
      );
    } else if (action === "unpublish") {
      await blogService.bulkSetPublished(
        ids,
        false,
        session.adminId,
        adminClientIp(request),
      );
    } else if (action === "delete") {
      await blogService.bulkDelete(ids, session.adminId, adminClientIp(request));
    } else {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed bulk blog operation:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

async function handleDELETE(request: NextRequest) {
  try {
    const session = await getSession(request);
    if (!session?.adminId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Post ID required" }, { status: 400 });
    }

    await blogService.deletePost(id, session.adminId, adminClientIp(request));
    return NextResponse.json({ success: true });
  } catch (error) {
    if (isPrismaNotFound(error)) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }
    console.error("Failed to delete blog post:", error);
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}

export const POST = requireAdmin(requirePermission("blog", "update")(handlePOST));
export const PUT = requireAdmin(requirePermission("blog", "update")(handlePUT));
export const PATCH = requireAdmin(requirePermission("blog", "update")(handlePATCH));
export const DELETE = requireAdmin(requirePermission("blog", "update")(handleDELETE));
