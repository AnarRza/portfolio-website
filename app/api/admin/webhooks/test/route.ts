/**
 * @file Send a test notification to the configured Telegram/Slack/Discord integration.
 */

import { NextRequest, NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission, getSessionUser } from "@/lib/auth/require-permission";
import { webhookConfigRepository } from "@/lib/repositories/webhook-config.repository";
import {
  decryptSecretField,
  formatMessage,
} from "@/lib/services/webhook.service";
import { webhookTestBodySchema } from "@/lib/validations/webhook.schema";

export const runtime = "nodejs";

async function handlePOST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const parsed = webhookTestBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const row = await webhookConfigRepository.ensureRow();
  const event = parsed.data.event ?? "contact.new";
  const text = formatMessage(event, {
    name: "Test User",
    email: "test@example.com",
    subject: "Webhook test",
  });

  try {
    if (parsed.data.platform === "telegram") {
      const tg = row.telegram as { enabled?: boolean; chatId?: string; botTokenEnc?: string };
      if (!tg?.enabled || !tg.chatId || !tg.botTokenEnc) {
        return NextResponse.json({ error: "Telegram is not configured" }, { status: 400 });
      }
      const token = decryptSecretField(tg.botTokenEnc);
      const url = `https://api.telegram.org/bot${token}/sendMessage`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: tg.chatId, text }),
      });
      if (!res.ok) {
        return NextResponse.json({ error: "Telegram request failed" }, { status: 502 });
      }
    } else if (parsed.data.platform === "slack") {
      const s = row.slack as { enabled?: boolean; webhookUrlEnc?: string };
      if (!s?.enabled || !s.webhookUrlEnc) {
        return NextResponse.json({ error: "Slack is not configured" }, { status: 400 });
      }
      const url = decryptSecretField(s.webhookUrlEnc);
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) {
        return NextResponse.json({ error: "Slack request failed" }, { status: 502 });
      }
    } else {
      const d = row.discord as { enabled?: boolean; webhookUrlEnc?: string };
      if (!d?.enabled || !d.webhookUrlEnc) {
        return NextResponse.json({ error: "Discord is not configured" }, { status: 400 });
      }
      const url = decryptSecretField(d.webhookUrlEnc);
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text }),
      });
      if (!res.ok) {
        return NextResponse.json({ error: "Discord request failed" }, { status: 502 });
      }
    }
  } catch {
    return NextResponse.json({ error: "Send failed" }, { status: 500 });
  }

  const user = await getSessionUser();
  if (user) {
    const { logAction } = await import("@/lib/audit/log");
    const { AuditAction } = await import("@/lib/audit/actions");
    logAction(user.id, AuditAction.WEBHOOK_CONFIG_UPDATE, "webhooks:test", undefined, {
      platform: parsed.data.platform,
    });
  }

  return NextResponse.json({ ok: true });
}

export const POST = requireAdmin(requirePermission("settings", "update")(handlePOST));
