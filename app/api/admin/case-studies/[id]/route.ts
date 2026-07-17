/**
 * @file route.ts — /api/admin/case-studies/[id]
 * @description Single case study read, partial update with actions, and delete.
 *
 * WHY: REST shape matches edit page + row actions; DELETE uses confirm in UI only.
 * HOW: `requireAdmin` → Zod on PATCH → service mutations (audit + revalidate inside service).
 * ALTERNATIVES: RPC `updateCaseStudy` only (rejected: explicit publish/archive actions).
 *
 * @dependencies next/server, @/lib/auth/session, @/lib/auth/middleware, @/lib/services/case-study.service
 * @sideEffects Prisma writes on PATCH/DELETE, audit, ISR revalidation
 */

import { NextRequest, NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import {
  caseStudyService,
  CaseStudyValidationError,
  DuplicateCaseStudySlugError,
} from "@/lib/services/case-study.service";

export const runtime = "nodejs";

function adminClientIp(request: NextRequest): string | undefined {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined
  );
}

async function handleGET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const row = await caseStudyService.getCaseStudyById(id);
  if (!row) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, data: row });
}

async function handlePATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getSession(request);
  if (!session?.adminId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const body = json as { action?: string };
  try {
    if (body.action === "publish") {
      const row = await caseStudyService.publishCaseStudy(
        id,
        session.adminId,
        adminClientIp(request),
      );
      return NextResponse.json({ ok: true, data: row });
    }
    if (body.action === "archive") {
      const row = await caseStudyService.archiveCaseStudy(
        id,
        session.adminId,
        adminClientIp(request),
      );
      return NextResponse.json({ ok: true, data: row });
    }
    if (body.action === "draft") {
      const row = await caseStudyService.draftCaseStudy(
        id,
        session.adminId,
        adminClientIp(request),
      );
      return NextResponse.json({ ok: true, data: row });
    }
    if (body.action === "toggleFeatured") {
      const row = await caseStudyService.toggleFeaturedCaseStudy(
        id,
        session.adminId,
        adminClientIp(request),
      );
      return NextResponse.json({ ok: true, data: row });
    }
    const row = await caseStudyService.updateCaseStudy(
      id,
      json,
      session.adminId,
      adminClientIp(request),
    );
    return NextResponse.json({ ok: true, data: row });
  } catch (e) {
    if (e instanceof CaseStudyValidationError) {
      return NextResponse.json(
        { error: "Invalid body", issues: e.zodError.flatten() },
        { status: 400 },
      );
    }
    if (e instanceof DuplicateCaseStudySlugError) {
      return NextResponse.json({ error: e.message }, { status: 409 });
    }
    if (e instanceof Error && e.message === "Case study not found") {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    console.error("admin case-studies PATCH:", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

async function handleDELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getSession(request);
  if (!session?.adminId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  try {
    await caseStudyService.deleteCaseStudy(
      id,
      session.adminId,
      adminClientIp(request),
    );
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof Error && e.message === "Case study not found") {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    console.error("admin case-studies DELETE:", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export const GET = requireAdmin(handleGET);
export const PATCH = requireAdmin(handlePATCH);
export const DELETE = requireAdmin(requirePermission("case-studies", "delete")(handleDELETE));
