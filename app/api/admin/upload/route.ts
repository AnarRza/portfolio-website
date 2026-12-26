import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import { join, basename, extname } from "path";
import { randomUUID } from "crypto";
import { requireAdmin } from "@/lib/auth/middleware";

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const ALLOWED_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"]);

const MAX_BYTES = 5 * 1024 * 1024;

/** Accepts multipart `file` field, validates type/size/name, writes to `data/uploads/<uuid>.<ext>`. */
async function handlePOST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "File too large (max 5MB)" },
        { status: 400 }
      );
    }

    const ext = extname(basename(file.name)).toLowerCase();
    if (!ALLOWED_EXT.has(ext)) {
      return NextResponse.json({ error: "Extension not allowed" }, { status: 400 });
    }

    if (!ALLOWED_MIME.has(file.type)) {
      return NextResponse.json({ error: "MIME type not allowed" }, { status: 400 });
    }

    const filename = `${randomUUID()}${ext}`;
    const dir = join(process.cwd(), "data", "uploads");
    await mkdir(dir, { recursive: true });

    const bytes = await file.arrayBuffer();
    await writeFile(join(dir, filename), Buffer.from(bytes));

    return NextResponse.json({
      success: true,
      url: `/api/uploads/${filename}`,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { success: false, error: "Upload failed" },
      { status: 500 }
    );
  }
}

export const POST = requireAdmin(handlePOST);
