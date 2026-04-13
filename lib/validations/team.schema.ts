/**
 * @file lib/validations/team.schema.ts
 * @description Zod schemas for team invites and member updates.
 *
 * WHY: Shared validation for API bodies (server `safeParse`).
 * HOW: Strict strings + native enums from Prisma.
 *
 * @dependencies zod, @prisma/client
 * @sideEffects none
 */

import { AdminRole } from "@prisma/client";
import { z } from "zod";

export const InviteMemberSchema = z.object({
  email: z.string().trim().email().max(320),
  role: z.nativeEnum(AdminRole),
});

export const AcceptInviteSchema = z
  .object({
    displayName: z.string().trim().min(1).max(120),
    password: z.string().min(8).max(128),
    confirmPassword: z.string().min(8).max(128),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const UpdateRoleSchema = z.object({
  role: z.nativeEnum(AdminRole),
});

export const PatchMemberBodySchema = z
  .object({
    role: z.nativeEnum(AdminRole).optional(),
    isActive: z.boolean().optional(),
  })
  .refine((v) => v.role !== undefined || v.isActive !== undefined, {
    message: "Boş PATCH",
  })
  .refine((v) => !(v.role !== undefined && v.isActive !== undefined), {
    message: "Yalnız role və ya isActive göndərin",
  });

export const TeamFilterSchema = z.object({
  search: z.string().trim().max(200).optional(),
  includeInactive: z.coerce.boolean().optional().default(true),
});

export type InviteMemberInput = z.infer<typeof InviteMemberSchema>;
export type AcceptInviteInput = z.infer<typeof AcceptInviteSchema>;
export type TeamFilterInput = z.infer<typeof TeamFilterSchema>;
