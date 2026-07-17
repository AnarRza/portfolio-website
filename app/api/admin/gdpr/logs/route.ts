

import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";

import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import { gdprService } from "@/lib/services/gdpr.service";
import { ConsentLogFilterSchema } from "@/lib/validations/gdpr.schema";

export const runtime = "nodejs";

async function handleGET(request: NextRequest) {
  const raw = Object.fromEntries(request.nextUrl.searchParams.entries());
  try {
    const query = ConsentLogFilterSchema.parse(raw);
    const result = await gdprService.getConsentLogs(query);
    return NextResponse.json(result);
  } catch (e) {
    if (e instanceof ZodError) {
      return NextResponse.json(
        { error: "Invalid query", issues: e.flatten() },
        { status: 400 },
      );
    }
    console.error("gdpr logs GET failed", e);
    return NextResponse.json({ error: "Failed to load logs" }, { status: 500 });
  }
}

export const GET = requireAdmin(requirePermission("settings", "read")(handleGET));
