import { describe, it, expect, vi, beforeEach } from "vitest";

const auditCreate = vi.fn().mockResolvedValue({ id: "log-1" });

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    auditLog: {
      create: (...args: unknown[]) => auditCreate(...args),
    },
  },
}));

import { logAction } from "@/lib/audit/log";

async function flushAuditMicrotask(): Promise<void> {
  await new Promise<void>((resolve) => setImmediate(resolve));
}

describe("logAction", () => {
  beforeEach(() => {
    auditCreate.mockClear();
  });

  it("writes AuditLog row with serialized before/after", async () => {
    logAction("admin", "test.action", "target-1", { a: 1 }, { b: 2 }, "127.0.0.1");
    await flushAuditMicrotask();
    expect(auditCreate).toHaveBeenCalledTimes(1);
    const arg = auditCreate.mock.calls[0][0] as {
      data: {
        adminId: string;
        action: string;
        target: string | null;
        before: unknown;
        after: unknown;
        ip: string | null;
      };
    };
    expect(arg.data.adminId).toBe("admin");
    expect(arg.data.action).toBe("test.action");
    expect(arg.data.target).toBe("target-1");
    expect(arg.data.before).toEqual({ a: 1 });
    expect(arg.data.after).toEqual({ b: 2 });
    expect(arg.data.ip).toBe("127.0.0.1");
  });

  it("stores fallback JSON when payload is not serializable", async () => {
    const circular: Record<string, unknown> = {};
    circular.self = circular;
    logAction("system", "test.circular", "t", circular, undefined, undefined);
    await flushAuditMicrotask();
    expect(auditCreate).toHaveBeenCalled();
    const arg = auditCreate.mock.calls[0][0] as { data: { before: unknown } };
    expect(arg.data.before).toEqual({ _error: "unserializable_audit_payload" });
  });

  it("does not throw when prisma.create rejects", async () => {
    auditCreate.mockRejectedValueOnce(new Error("db down"));
    logAction("admin", "test.fail", undefined, undefined, undefined, undefined);
    await flushAuditMicrotask();
    expect(auditCreate).toHaveBeenCalled();
  });
});
