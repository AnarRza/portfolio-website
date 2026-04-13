/**
 * @file lib/repositories/invite.repository.ts
 * @description Prisma access for staff invite tokens.
 *
 * WHY: Isolate invite lifecycle queries for the team service.
 * HOW: create/find/mark used/delete expired.
 *
 * @dependencies @/lib/db/prisma
 * @sideEffects Prisma reads/writes
 */

import type { InviteToken, Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";

async function create(
  data: Prisma.InviteTokenCreateInput,
): Promise<InviteToken> {
  return prisma.inviteToken.create({ data });
}

async function findById(id: string): Promise<InviteToken | null> {
  return prisma.inviteToken.findUnique({ where: { id } });
}

export type InviteTokenWithInviter = Prisma.InviteTokenGetPayload<{
  include: { inviter: true };
}>;

async function findByToken(token: string): Promise<InviteTokenWithInviter | null> {
  return prisma.inviteToken.findUnique({
    where: { token },
    include: { inviter: true },
  });
}

async function markUsed(id: string): Promise<InviteToken> {
  return prisma.inviteToken.update({
    where: { id },
    data: { usedAt: new Date() },
  });
}

async function findPendingByEmail(email: string): Promise<InviteToken[]> {
  const now = new Date();
  return prisma.inviteToken.findMany({
    where: {
      email: { equals: email, mode: "insensitive" },
      usedAt: null,
      expiresAt: { gt: now },
    },
    orderBy: { createdAt: "desc" },
  });
}

async function findAllPending(): Promise<
  (InviteToken & { inviter: { displayName: string | null; username: string } })[]
> {
  const now = new Date();
  return prisma.inviteToken.findMany({
    where: { usedAt: null, expiresAt: { gt: now } },
    orderBy: { createdAt: "desc" },
    include: {
      inviter: { select: { displayName: true, username: true } },
    },
  });
}

async function deleteExpired(): Promise<{ count: number }> {
  const now = new Date();
  return prisma.inviteToken.deleteMany({
    where: { expiresAt: { lt: now } },
  });
}

async function deleteById(id: string): Promise<void> {
  await prisma.inviteToken.delete({ where: { id } }).catch(() => undefined);
}

export const inviteRepository = {
  create,
  findById,
  findByToken,
  markUsed,
  findPendingByEmail,
  findAllPending,
  deleteExpired,
  deleteById,
};
