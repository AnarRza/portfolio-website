/**
 * @file Webhook integration config (singleton row) — GET/PATCH with audit.
 */

import { NextRequest, NextResponse } from "next/server";

import { AuditAction } from "@/lib/audit/actions";
import { logAction } from "@/lib/audit/log";
import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission, getSessionUser } from "@/lib/auth/require-permission";
import { webhookConfigRepository } from "@/lib/repositories/webhook-config.repository";
import {
  encryptSecretField,
  telegramToAdminDto,
} from "@/lib/services/webhook.service";
import { webhookPatchSchema } from "@/lib/validations/webhook.schema";

export const runtime = "nodejs";

function clientIp(request: NextRequest): string | undefined {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
}

async function handleGET(_request: NextRequest) {
  const row = await webhookConfigRepository.ensureRow();
  const telegram = telegramToAdminDto(
    row.telegram as Parameters<typeof telegramToAdminDto>[0],
  );
  return NextResponse.json({
    data: {
      events: row.events,
      telegram,
      slack: row.slack,
      discord: row.discord,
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
  const parsed = webhookPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const current = await webhookConfigRepository.ensureRow();
  const patch = parsed.data;

  const nextTelegram =
    patch.telegram !== undefined
      ? {
          enabled: patch.telegram.enabled,
          chatId: patch.telegram.chatId?.trim() || undefined,
          botTokenEnc:
            patch.telegram.botToken && patch.telegram.botToken.trim().length > 0
              ? encryptSecretField(patch.telegram.botToken.trim())
              : (current.telegram as { botTokenEnc?: string } | null)?.botTokenEnc,
        }
      : current.telegram;

  const mergeUrlEnc = (
    prev: unknown,
    next?: { enabled: boolean; webhookUrl?: string },
  ) => {
    if (!next) return prev;
    const p = prev as { webhookUrlEnc?: string } | null;
    return {
      enabled: next.enabled,
      webhookUrlEnc:
        next.webhookUrl && next.webhookUrl.trim().length > 0
          ? encryptSecretField(next.webhookUrl.trim())
          : p?.webhookUrlEnc,
    };
  };

  const nextSlack =
    patch.slack !== undefined ? mergeUrlEnc(current.slack, patch.slack) : current.slack;
  const nextDiscord =
    patch.discord !== undefined
      ? mergeUrlEnc(current.discord, patch.discord)
      : current.discord;

  const updated = await webhookConfigRepository.update({
    telegram: nextTelegram === undefined ? undefined : (nextTelegram as object),
    slack: nextSlack === undefined ? undefined : (nextSlack as object),
    discord: nextDiscord === undefined ? undefined : (nextDiscord as object),
    events: patch.events === undefined ? undefined : patch.events,
  });

  logAction(
    user.id,
    AuditAction.WEBHOOK_CONFIG_UPDATE,
    "webhooks",
    { events: current.events },
    { events: updated.events },
    clientIp(request),
  );

  const telegram = telegramToAdminDto(
    updated.telegram as Parameters<typeof telegramToAdminDto>[0],
  );
  return NextResponse.json({
    data: {
      events: updated.events,
      telegram,
      slack: updated.slack,
      discord: updated.discord,
    },
  });
}

export const GET = requireAdmin(requirePermission("settings", "read")(handleGET));
export const PATCH = requireAdmin(requirePermission("settings", "update")(handlePATCH));
