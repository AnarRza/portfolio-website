

import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";

import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import { getSession } from "@/lib/auth/session";
import { gdprService } from "@/lib/services/gdpr.service";
import { GdprConfigPatchSchema } from "@/lib/validations/gdpr.schema";

export const runtime = "nodejs";

function adminClientIp(request: NextRequest): string | undefined {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined;
}

async function handleGET(_request: NextRequest) {
  const row = await gdprService.getGdprConfig();
  return NextResponse.json(row);
}

async function handlePATCH(request: NextRequest) {
  const session = await getSession(request);
  if (!session?.adminId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  try {
    const patch = GdprConfigPatchSchema.parse(body);
    if (Object.keys(patch).length === 0) {
      return NextResponse.json({ error: "Empty body" }, { status: 400 });
    }
    const updated = await gdprService.updateGdprConfig(
      patch,
      session.adminId,
      adminClientIp(request),
    );
    return NextResponse.json(updated);
  } catch (e) {
    if (e instanceof ZodError) {
      return NextResponse.json(
        { error: "Invalid body", issues: e.flatten() },
        { status: 400 },
      );
    }
    console.error("gdpr PATCH failed", e);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}

export const GET = requireAdmin(requirePermission("settings", "read")(handleGET));
export const PATCH = requireAdmin(handlePATCH);
