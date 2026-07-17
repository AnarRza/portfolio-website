/**
 * @file route.ts — /api/admin/media
 * @description Cursor-paginated media list and authenticated multipart upload.
 *
 * WHY: Primary admin surface for the Media Library grid/infinite scroll.
 * HOW: GET → Zod query via service; POST → `FormData` + `uploadFile` (Sharp + Supabase + Prisma + audit).
 * ALTERNATIVES: Presigned browser uploads (rejected: duplicate hash + audit must stay server-side).
 *
 * @dependencies next/server, @/lib/auth/session, @/lib/auth/middleware, @/lib/services/media.service
 * @sideEffects POST: Storage upload, Prisma insert, audit log, revalidatePath
 */

import { NextRequest, NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import { mediaFolderZod } from "@/lib/validations/media.schema";
import {
  mediaService,
  MediaDuplicateError,
  MediaStorageConfigError,
} from "@/lib/services/media.service";

export const runtime = "nodejs";

function adminClientIp(request: NextRequest): string | undefined {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined
  );
}

async function handleGET(request: NextRequest) {
  const raw = Object.fromEntries(request.nextUrl.searchParams.entries());
  const result = await mediaService.getMediaFiles(raw);
  if (result.ok === false) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json({
    data: result.data,
    nextCursor: result.nextCursor,
    hasMore: result.hasMore,
  });
}

async function handlePOST(request: NextRequest) {
  const session = await getSession(request);
  if (!session?.adminId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart body" }, { status: 400 });
  }

  const file = formData.get("file");
  const folderRaw = formData.get("folder");
  const altRaw = formData.get("altText");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  const folderParsed = mediaFolderZod.safeParse(
    typeof folderRaw === "string" ? folderRaw : "",
  );
  if (!folderParsed.success) {
    return NextResponse.json({ error: "Invalid folder" }, { status: 400 });
  }

  const altText =
    typeof altRaw === "string" && altRaw.trim() ? altRaw.trim() : undefined;

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const dto = await mediaService.uploadFile({
      buffer,
      originalFilename: file.name || "upload",
      clientMimeType: file.type || "",
      folder: folderParsed.data,
      altText,
      adminId: session.adminId,
      ip: adminClientIp(request),
    });
    return NextResponse.json({ ok: true, data: dto }, { status: 201 });
  } catch (e) {
    if (e instanceof MediaDuplicateError) {
      return NextResponse.json(
        {
          error: "duplicate",
          message: "Bu fayl artıq kitabxanada mövcuddur",
          existing: {
            id: e.existing.id,
            publicUrl: e.existing.publicUrl,
            filename: e.existing.filename,
          },
        },
        { status: 409 },
      );
    }
    if (e instanceof MediaStorageConfigError) {
      return NextResponse.json(
        { error: "Storage not configured", message: e.message },
        { status: 503 },
      );
    }
    const msg = e instanceof Error ? e.message : "Upload failed";
    const status =
      msg.includes("Unsupported") || msg.includes("too large") || msg.includes("large")
        ? 400
        : 500;
    return NextResponse.json({ error: msg }, { status });
  }
}

export const GET = requireAdmin(requirePermission("media", "read")(handleGET));
export const POST = requireAdmin(requirePermission("media", "create")(handlePOST));
