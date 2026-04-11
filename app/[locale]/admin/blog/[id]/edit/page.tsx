// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Admin entry for editing an existing `BlogPost` by id.
// ⚡ WHY THIS APPROACH: Hydrate editor from Prisma via `buildBlogEditorInitialPayload` (no public JSON round-trip).
// 🔄 ALTERNATIVES: Client fetch GET /api/blog/posts then filter by id (noisier + larger payload).
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { notFound, redirect } from "next/navigation";

import BlogPostEditorClient from "@/components/admin/blog/BlogPostEditorClient";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { buildBlogEditorInitialPayload } from "@/lib/mappers/blog-editor-initial";
import { blogRepository } from "@/lib/repositories/blog.repository";

export default async function EditBlogPostPage({
  params,
}: {
  params: { locale: string; id: string };
}) {
  const session = await getSession();
  if (!session?.adminId) {
    redirect(`/${params.locale}/admin/login`);
  }

  const post = await blogRepository.findById(params.id);
  if (!post) {
    notFound();
  }

  const tags = await prisma.tag.findMany({
    orderBy: { name: "asc" },
    select: { name: true },
  });

  return (
    <BlogPostEditorClient
      mode="edit"
      locale={params.locale}
      allTagNames={tags.map((t) => t.name)}
      initial={buildBlogEditorInitialPayload(post)}
    />
  );
}
