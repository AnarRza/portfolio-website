import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdminOrRevalidateSecret } from "@/lib/auth/middleware";

/** Revalidates Next.js cache entries by path and/or tag. */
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
