import { ImageResponse } from "@vercel/og";
import { NextResponse } from "next/server";

import { blogService } from "@/lib/services/blog.service";

export const runtime = "nodejs";

export const revalidate = 3600;

export async function GET(
  _request: Request,
  { params }: { params: { slug: string } },
) {
  const row = await blogService.getPostBySlug(params.slug, "az");
  if (!row) {
    return new Response("Not found", { status: 404 });
  }
  const title =
    (row.title as Record<string, string>)?.az ?? params.slug;
  const excerpt = (row.excerpt as Record<string, string>)?.az ?? "";
  const cover = row.coverImage?.trim();

  if (cover && (cover.startsWith("http://") || cover.startsWith("https://"))) {
    return NextResponse.redirect(cover, 302);
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 64,
          background: "linear-gradient(135deg,#0f172a,#4f46e5)",
          color: "white",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ fontSize: 18, opacity: 0.85, marginBottom: 16 }}>blog</div>
        <div style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.1 }}>{title}</div>
        {excerpt ? (
          <div style={{ fontSize: 26, marginTop: 20, opacity: 0.9, maxWidth: 960 }}>{excerpt}</div>
        ) : null}
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
