// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Serve files from `data/uploads` safely (only UUID filenames) since they are no longer under `public/`.
// ⚡ WHY THIS APPROACH: Strict filename regex + `fs.createReadStream` would be next step; small files use `readFile` for simplicity.
// 🔄 ALTERNATIVES: Signed CDN URLs (rejected: Phase 1); Next/Image remotePatterns pointing to API (works with absolute URL).
// ⚠️  TRADEOFFS: Every image hits Node — add caching headers for performance later.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { NextRequest, NextResponse } from "next/server";
import { readFile } from "fs/promises";
import { join } from "path";
import { existsSync } from "fs";

const FILENAME_SAFE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpe?g|png|webp|gif)$/i;

const MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

/**
 * @description Public read for validated upload names only.
 * @security Rejects `..`, absolute paths, and non-UUID names — prevents path traversal (`../../../etc/passwd` style tricks via filename).
 */
export async function GET(
  _request: NextRequest,
  context: { params: { filename: string } }
) {
  const filename = context.params.filename;
  if (!FILENAME_SAFE.test(filename)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const filepath = join(process.cwd(), "data", "uploads", filename);
  if (!existsSync(filepath)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const ext = filename.slice(filename.lastIndexOf(".")).toLowerCase();
  const contentType = MIME[ext] ?? "application/octet-stream";

  const buf = await readFile(filepath);
  return new NextResponse(buf, {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
