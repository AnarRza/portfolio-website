/**
 * @file Update current admin profile fields (displayName, email, avatarUrl).
 */

import { NextRequest, NextResponse } from "next/server";

import { AuditAction } from "@/lib/audit/actions";
import { logAction } from "@/lib/audit/log";
import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission, getSessionUser } from "@/lib/auth/require-permission";
import { adminUserRepository } from "@/lib/repositories/admin-user.repository";
import { adminProfilePatchSchema } from "@/lib/validations/profile.schema";

export const runtime = "nodejs";

function clientIp(request: NextRequest): string | undefined {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
}

async function handleGET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({
    data: {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      email: user.email,
      avatarUrl: user.avatarUrl,
      totpEnabled: user.totpEnabled,
    },
  });
}

async function handlePATCH(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = adminProfilePatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  if (parsed.data.email) {
    const other = await adminUserRepository.findByEmail(parsed.data.email);
    if (other && other.id !== user.id) {
      return NextResponse.json({ error: "Email artıq istifadə olunur" }, { status: 409 });
    }
  }

  const updated = await adminUserRepository.update(user.id, {
    displayName:
      parsed.data.displayName === undefined ? undefined : parsed.data.displayName,
    email: parsed.data.email === undefined ? undefined : parsed.data.email,
    avatarUrl: parsed.data.avatarUrl === undefined ? undefined : parsed.data.avatarUrl,
  });

  logAction(
    user.id,
    AuditAction.CONFIG_UPDATE,
    `admin_profile:${user.id}`,
    { displayName: user.displayName, email: user.email, avatarUrl: user.avatarUrl },
    {
      displayName: updated.displayName,
      email: updated.email,
      avatarUrl: updated.avatarUrl,
    },
    clientIp(request),
  );

  return NextResponse.json({
    data: {
      id: updated.id,
      displayName: updated.displayName,
      email: updated.email,
      avatarUrl: updated.avatarUrl,
    },
  });
}

export const GET = requireAdmin(requirePermission("settings", "read")(handleGET));
export const PATCH = requireAdmin(requirePermission("settings", "update")(handlePATCH));
