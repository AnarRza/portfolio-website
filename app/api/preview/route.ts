import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { requireAdmin } from "@/lib/auth/middleware";
import {
  deletePreviewSession,
  getPreviewSession,
  putPreviewSession,
} from "@/lib/preview/preview-store";

export const runtime = "nodejs";

const bodySchema = z.object({
  section: z.string().trim().min(1).max(64),
  data: z.unknown(),
});

const deleteBodySchema = z.object({
  token: z.string().uuid(),
});

async function handlePOST(request: NextRequest) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid body", details: parsed.error.flatten() },
      { status: 400 },
    );
  }
  const { section, data } = parsed.data;
  const token = putPreviewSession(section, data);
  return NextResponse.json({ token });
}

async function handleDELETE(request: NextRequest) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = deleteBodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid body", details: parsed.error.flatten() },
      { status: 400 },
    );
  }
  deletePreviewSession(parsed.data.token);
  return NextResponse.json({ ok: true });
}

/**
 * Public read by token (short-lived draft); token is unguessable UUID.
 */
export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token");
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

export const POST = requireAdmin(handlePOST);
export const DELETE = requireAdmin(handleDELETE);
