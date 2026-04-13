/**
 * @file route.ts — /api/admin/team/invites
 * @description Pending invite list (SUPER_ADMIN).
 */

import { NextResponse } from "next/server";

import { requireRole } from "@/lib/auth/require-permission";
import { inviteRepository } from "@/lib/repositories/invite.repository";

export const runtime = "nodejs";

async function handleGET() {
  const data = await inviteRepository.findAllPending();
  return NextResponse.json({ data });
}

export const GET = requireRole("SUPER_ADMIN")(handleGET);
