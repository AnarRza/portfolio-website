import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { requireAdmin } from "@/lib/auth/middleware";
import { putPreviewSession } from "@/lib/preview/preview-store";

export const runtime = "nodejs";

const bodySchema = z.object({
  section: z.string().trim().min(1).max(64),
  data: z.unknown(),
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

export const POST = requireAdmin(handlePOST);
