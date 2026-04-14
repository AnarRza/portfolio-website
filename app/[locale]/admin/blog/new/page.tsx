

import { redirect } from "next/navigation";

import BlogPostEditorClient from "@/components/admin/blog/BlogPostEditorClient";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";

export default async function NewBlogPostPage({
  params,
}: {
  params: { locale: string };
}) {
  const session = await getSession();
  if (!session?.adminId) {
    redirect(`/${params.locale}/admin/login`);
  }

  const tags = await prisma.tag.findMany({
    orderBy: { name: "asc" },
    select: { name: true },
  });

  return (
    <BlogPostEditorClient
      mode="new"
      locale={params.locale}
      allTagNames={tags.map((t) => t.name)}
      initial={null}
    />
  );
}
