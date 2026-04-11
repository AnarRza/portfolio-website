import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";

function toAuditJson(value: unknown): Prisma.InputJsonValue | undefined {
  if (value === undefined) return undefined;
  try {
    return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
  } catch {
    return { _error: "unserializable_audit_payload" };
  }
}


/** Fire-and-forget persist to `AuditLog`. Prefer `AuditAction` from `@/lib/audit/actions`. */
export function logAction(
  adminId: string,
  action: string,
  target?: string,
  before?: unknown,
  after?: unknown,
  ip?: string,
): void {
  void (async () => {
    try {
      await prisma.auditLog.create({
        data: {
          adminId,
          action,
          target: target ?? null,
          before: toAuditJson(before) ?? undefined,
          after: toAuditJson(after) ?? undefined,
          ip: ip ?? null,
        },
      });
    } catch {
      // Fire-and-forget: never break primary request path
    }
  })();
}
