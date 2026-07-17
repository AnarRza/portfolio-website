

import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";

import { getSession } from "@/lib/auth/session";
import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import { navFooterService } from "@/lib/services/nav-footer.service";

export const runtime = "nodejs";

function adminClientIp(request: NextRequest): string | undefined {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined;
}

async function handleGET(_request: NextRequest) {
  const row = await navFooterService.getNavbarConfig();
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
    const updated = await navFooterService.updateNavbarConfig(
      body,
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
    console.error("navbar PATCH failed", e);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}

export const GET = requireAdmin(requirePermission("site", "read")(handleGET));
export const PATCH = requireAdmin(handlePATCH);
