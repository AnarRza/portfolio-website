/**
 * @file lib/repositories/admin-user.repository.ts
 * @description Prisma data access for `AdminUser` (team + auth).
 *
 * WHY: Keeps services free of raw Prisma delegates.
 * HOW: Thin `findMany` / `findUnique` / `update` wrappers.
 * ALTERNATIVES: Prisma in route handlers (rejected: duplicates queries).
 *
 * @dependencies @/lib/db/prisma, @prisma/client
 * @sideEffects Prisma reads/writes
 */

import type { AdminRole, AdminUser, Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";

export type AdminUserFilter = {
  search?: string;
  includeInactive?: boolean;
};

function buildWhere(filter: AdminUserFilter): Prisma.AdminUserWhereInput {
  const where: Prisma.AdminUserWhereInput = {};
  if (!filter.includeInactive) {
    where.isActive = true;
  }
  if (filter.search?.trim()) {
    const q = filter.search.trim();
    where.OR = [
      { username: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
      { displayName: { contains: q, mode: "insensitive" } },
    ];
  }
  return where;
}

async function findAll(filter: AdminUserFilter = {}): Promise<AdminUser[]> {
  return prisma.adminUser.findMany({
    where: buildWhere(filter),
    orderBy: [{ createdAt: "asc" }],
  });
}

async function findById(id: string): Promise<AdminUser | null> {
  return prisma.adminUser.findUnique({ where: { id } });
}

async function findByUsername(username: string): Promise<AdminUser | null> {
  return prisma.adminUser.findUnique({ where: { username } });
}

async function findByEmail(email: string): Promise<AdminUser | null> {
  return prisma.adminUser.findFirst({
    where: { email: { equals: email, mode: "insensitive" } },
  });
}

async function create(data: Prisma.AdminUserCreateInput): Promise<AdminUser> {
  return prisma.adminUser.create({ data });
}

async function update(
  id: string,
  data: Prisma.AdminUserUpdateInput,
): Promise<AdminUser> {
  return prisma.adminUser.update({ where: { id }, data });
}

async function updateRole(id: string, role: AdminRole): Promise<AdminUser> {
  return prisma.adminUser.update({ where: { id }, data: { role } });
}

async function setActive(id: string, isActive: boolean): Promise<AdminUser> {
  return prisma.adminUser.update({ where: { id }, data: { isActive } });
}

async function updateLastLogin(id: string): Promise<AdminUser> {
  return prisma.adminUser.update({
    where: { id },
    data: { lastLoginAt: new Date() },
  });
}

async function countByRole(role: AdminRole): Promise<number> {
  return prisma.adminUser.count({ where: { role, isActive: true } });
}

async function setPasswordResetToken(
  id: string,
  token: string,
  expiresAt: Date,
): Promise<AdminUser> {
  return prisma.adminUser.update({
    where: { id },
    data: {
      passwordResetToken: token,
      passwordResetExpiry: expiresAt,
    },
  });
}

async function findActiveByPasswordResetToken(
  token: string,
): Promise<AdminUser | null> {
  return prisma.adminUser.findFirst({
    where: {
      passwordResetToken: token,
      isActive: true,
      passwordResetExpiry: { gt: new Date() },
    },
  });
}

async function finalizePasswordReset(
  id: string,
  passwordHash: string,
): Promise<AdminUser> {
  return prisma.adminUser.update({
    where: { id },
    data: {
      passwordHash,
      passwordResetToken: null,
      passwordResetExpiry: null,
    },
  });
}

export const adminUserRepository = {
  findAll,
  findById,
  findByUsername,
  findByEmail,
  create,
  update,
  updateRole,
  setActive,
  updateLastLogin,
  countByRole,
  setPasswordResetToken,
  findActiveByPasswordResetToken,
  finalizePasswordReset,
};
