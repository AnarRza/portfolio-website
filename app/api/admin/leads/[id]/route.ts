import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import { contactService } from "@/lib/services/contact.service";
import { leadPatchBodySchema } from "@/lib/validations/lead.schema";

export const runtime = "nodejs";

function adminClientIp(request: NextRequest): string | undefined {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined
  );
}

function revalidateLeadsPages(): void {
  for (const loc of ["az", "en", "ru"] as const) {
    revalidatePath(`/${loc}/admin/leads`);
  }
}

type RouteCtx = { params: { id: string } };

async function handleGET(_request: NextRequest, context: RouteCtx) {
  const { id } = context.params;
  const detail = await contactService.getLeadDetailWithHistory(id);
  if (!detail) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(detail);
}

async function handlePATCH(request: NextRequest, context: RouteCtx) {
  const session = await getSession(request);
  if (!session?.adminId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = context.params;

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = leadPatchBodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid body", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const lead = await contactService.processLeadPatch(
    id,
    parsed.data,
    session.adminId,
    adminClientIp(request),
  );
  if (!lead) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  revalidateLeadsPages();
  return NextResponse.json({ ok: true, lead });
}

async function handleDELETE(request: NextRequest, context: RouteCtx) {
  const session = await getSession(request);
  if (!session?.adminId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = context.params;
  const hard = request.nextUrl.searchParams.get("hard") === "true";

  if (hard) {
    const ok = await contactService.deleteSubmissionFromAdmin(
      id,
      session.adminId,
      adminClientIp(request),
    );
    if (!ok) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
  } else {
    const ok = await contactService.softArchiveFromAdmin(
      id,
      session.adminId,
      adminClientIp(request),
    );
    if (!ok) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
  }

  revalidateLeadsPages();
  return NextResponse.json({ ok: true });
}

export const GET = requireAdmin(requirePermission("leads", "read")(handleGET));
export const PATCH = requireAdmin(requirePermission("leads", "update")(handlePATCH));
export const DELETE = requireAdmin(requirePermission("leads", "delete")(handleDELETE));
