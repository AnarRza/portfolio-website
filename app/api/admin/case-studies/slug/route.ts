/**
 * @file route.ts — /api/admin/case-studies/slug
 * @description Propose a unique URL slug from a human title (admin editor helper).
 *
 * WHY: Keeps slug collision logic in the service layer with Prisma checks.
 * HOW: `requireAdmin` → Zod body → `caseStudyService.resolveSlugFromTitle`.
 * ALTERNATIVES: Client-only slugify (rejected: cannot guarantee uniqueness).
 *
 * @dependencies next/server, @/lib/auth/middleware, @/lib/services/case-study.service, zod
 * @sideEffects none (read-only)
 */

import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";

import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import { caseStudyService } from "@/lib/services/case-study.service";

export const runtime = "nodejs";

async function handlePOST(request: NextRequest) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  try {
    const out = await caseStudyService.resolveSlugFromTitle(json);
    return NextResponse.json(out);
  } catch (e) {
    if (e instanceof ZodError) {
      return NextResponse.json(
        { error: "Invalid body", issues: e.flatten() },
        { status: 400 },
      );
    }
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export const POST = requireAdmin(requirePermission("case-studies", "create")(handlePOST));
