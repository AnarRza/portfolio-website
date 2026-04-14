import { NextResponse } from "next/server";

import { getPreviewSession } from "@/lib/preview/preview-store";

export const runtime = "nodejs";

type RouteCtx = { params: { token: string } };

export async function GET(_request: Request, context: RouteCtx) {
  const { token } = context.params;
  if (!token || token.length > 128) {
    return NextResponse.json({ error: "Invalid token" }, { status: 400 });
  }
  const row = getPreviewSession(token);
  if (!row) {
    return NextResponse.json({ error: "Not found or expired" }, { status: 404 });
  }
  return NextResponse.json({
    section: row.section,
    data: row.data,
    expiresAt: row.expiresAt,
  });
}
