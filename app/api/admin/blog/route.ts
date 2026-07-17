

import { NextRequest, NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import { notifySubscribers } from "@/lib/email";
import { blogPostToLegacyApi } from "@/lib/mappers/blog-api";
import { getSiteUrl } from "@/lib/seo/site-url";
import { blogService, DuplicateSlugError } from "@/lib/services/blog.service";

export const runtime = "nodejs";

function adminClientIp(request: NextRequest): string | undefined {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined;
}

async function handleGET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "10", 10)));
  const statusRaw = searchParams.get("status") || "all";
  const status =
    statusRaw === "published" ||
    statusRaw === "draft" ||
    statusRaw === "scheduled"
      ? statusRaw
      : "all";
  const search = searchParams.get("search") || "";
  const result = await blogService.listAdminBlogPosts({
    page,
    limit,
    status,
    search,
  });
  return NextResponse.json(result);
}

function normalizeAdminBlogWriteBody(
  raw: Record<string, unknown>,
): Record<string, unknown> {
  if (raw.seoMeta && !raw.seo) {
    return { ...raw, seo: raw.seoMeta };
  }
  return raw;
}

async function handlePOST(request: NextRequest) {
  const session = await getSession(request);
  if (!session?.adminId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = normalizeAdminBlogWriteBody(
    (await request.json()) as Record<string, unknown>,
  ) as Record<string, unknown> & {
    action?: string;
    title?: { az?: string; en?: string; ru?: string };
    excerpt?: { az?: string; en?: string; ru?: string };
    slug?: string;
  };

  if (body.action === "publish" && body.title && body.excerpt && body.slug) {
    const baseUrl = getSiteUrl();
    const slug = typeof body.slug === "string" ? body.slug : "";
    const locales = ["az", "en", "ru"] as const;
    for (const loc of locales) {
      const blogUrl = `${baseUrl}/${loc}/blog/${slug}`;
      const blogTitle = body.title?.[loc] ?? body.title?.az ?? "";
      const blogExcerpt = body.excerpt?.[loc] ?? body.excerpt?.az ?? "";
      notifySubscribers(blogTitle, blogExcerpt, blogUrl, loc).catch((error) => {
        console.error(`Failed to notify ${loc} subscribers:`, error);
      });
    }
    return NextResponse.json({
      message:
        "Blog post published successfully! Email notifications sent to subscribers.",
      emailsSent: true,
    });
  }

  try {
    const post = await blogService.createPost(
      body,
      session.adminId,
      adminClientIp(request),
    );
    return NextResponse.json(
      {
        success: true,
        post: blogPostToLegacyApi(post),
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof DuplicateSlugError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    if (error instanceof Error && error.message === "Invalid blog payload") {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }
    console.error("Failed to create blog post:", error);
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}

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

export const GET = requireAdmin(handleGET);
export const POST = requireAdmin(requirePermission("blog", "create")(handlePOST));
export const PATCH = requireAdmin(handlePATCH);
