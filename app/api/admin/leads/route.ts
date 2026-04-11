// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Authenticated CRM API over `ContactSubmission` (PII) for `/admin/leads` UI + CSV export later.
// ⚡ WHY THIS APPROACH: `requireAdmin` + Zod + service layer; stats/list/detail in one GET to cut round-trips.
// 🔄 ALTERNATIVES: tRPC router; separate `/api/admin/leads/stats` (rejected: extra waterfall for dashboard).
// 🗄️ DATA FLOW: Route → Zod → leadsAdminService → Prisma / contactService (audit inside service)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import { requireAdmin } from "@/lib/auth/middleware";
import {
  deleteLeadsForAdmin,
  getLeadAdminDetail,
  listLeadsForAdmin,
  patchLeadsForAdmin,
} from "@/lib/services/leads-admin.service";
import {
  adminLeadsDeleteSchema,
  adminLeadsPatchSchema,
  adminLeadsQuerySchema,
} from "@/lib/validation/admin-leads";

export const runtime = "nodejs";

function adminClientIp(request: NextRequest): string | undefined {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined
  );
}

function revalidateLeadsAdminUi(): void {
  for (const loc of ["az", "en", "ru"] as const) {
    revalidatePath(`/${loc}/admin/leads`);
  }
}

async function handleGET(request: NextRequest) {
  const raw = Object.fromEntries(request.nextUrl.searchParams.entries());
  const parsed = adminLeadsQuerySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid query", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { id, ...listQuery } = parsed.data;

  if (id) {
    const detail = await getLeadAdminDetail(id);
    if (!detail.ok) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({
      lead: detail.lead,
      statusHistory: detail.statusHistory,
    });
  }

  const list = await listLeadsForAdmin(listQuery);
  if (list.ok === false) {
    return NextResponse.json({ error: list.error }, { status: 400 });
  }

  return NextResponse.json({
    stats: list.stats,
    items: list.items,
    page: list.page,
    pageSize: list.pageSize,
    totalCount: list.totalCount,
  });
}

async function handlePATCH(request: NextRequest) {
  const session = await getSession(request);
  if (!session?.adminId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = adminLeadsPatchSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid body", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const result = await patchLeadsForAdmin(
    parsed.data,
    session.adminId,
    adminClientIp(request),
  );

  if (result.ok === false) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status ?? 400 },
    );
  }

  revalidateLeadsAdminUi();
  return NextResponse.json({ ok: true, affected: result.affected });
}

async function handleDELETE(request: NextRequest) {
  const session = await getSession(request);
  if (!session?.adminId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = adminLeadsDeleteSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid body", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const result = await deleteLeadsForAdmin(
    parsed.data,
    session.adminId,
    adminClientIp(request),
  );

  if (result.ok === false) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status ?? 400 },
    );
  }

  revalidateLeadsAdminUi();
  return NextResponse.json({ ok: true, affected: result.affected });
}

export const GET = requireAdmin(handleGET);
export const PATCH = requireAdmin(handlePATCH);
export const DELETE = requireAdmin(handleDELETE);
