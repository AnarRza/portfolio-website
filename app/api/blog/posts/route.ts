// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Public blog reads; mutating methods must not be anonymous (previously anyone could POST/PUT/DELETE).
// ⚡ WHY THIS APPROACH: Export bare `GET`, wrap mutators with `requireAdmin`.
// 🔄 ALTERNATIVES: Separate `/api/admin/blog-posts` only (rejected: would require large admin UI refactor now).
// ⚠️  TRADEOFFS: Same URL serves public + admin verbs — ensure CDN caches only GET.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { requireAdmin } from "@/lib/auth/middleware";

export async function GET(request: NextRequest) {
  try {
    const filePath = path.join(process.cwd(), "data", "blog-posts.json");
    const fileContents = await fs.readFile(filePath, "utf8");
    const posts = JSON.parse(fileContents);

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
    const newPost = await request.json();
    const filePath = path.join(process.cwd(), "data", "blog-posts.json");

    const fileContents = await fs.readFile(filePath, "utf8");
    const posts = JSON.parse(fileContents);

    posts.push(newPost);

    await fs.writeFile(filePath, JSON.stringify(posts, null, 2), "utf8");

    return NextResponse.json({ success: true, post: newPost });
  } catch (error) {
    console.error("Failed to save blog post:", error);
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}

/**
 * @security Stops attackers mutating competitor links or injecting malware into post bodies served from your domain.
 */
async function handlePUT(request: NextRequest) {
  try {
    const updatedPost = await request.json();
    const filePath = path.join(process.cwd(), "data", "blog-posts.json");

    const fileContents = await fs.readFile(filePath, "utf8");
    const posts = JSON.parse(fileContents);

    const index = posts.findIndex((p: { id: string }) => p.id === updatedPost.id);
    if (index !== -1) {
      posts[index] = { ...updatedPost, updatedAt: new Date().toISOString() };

      await fs.writeFile(filePath, JSON.stringify(posts, null, 2), "utf8");

      return NextResponse.json({ success: true, post: posts[index] });
    }
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  } catch (error) {
    console.error("Failed to update blog post:", error);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}

/**
 * @security Prevents total content wipe (DELETE all) that would nuke organic traffic overnight.
 */
async function handleDELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Post ID required" }, { status: 400 });
    }

    const filePath = path.join(process.cwd(), "data", "blog-posts.json");

    const fileContents = await fs.readFile(filePath, "utf8");
    const posts = JSON.parse(fileContents);

    const filteredPosts = posts.filter((p: { id: string }) => p.id !== id);

    if (filteredPosts.length === posts.length) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    await fs.writeFile(
      filePath,
      JSON.stringify(filteredPosts, null, 2),
      "utf8"
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete blog post:", error);
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}

export const POST = requireAdmin(handlePOST);
export const PUT = requireAdmin(handlePUT);
export const DELETE = requireAdmin(handleDELETE);
