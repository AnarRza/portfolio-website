/**
 * @description Outbound admin notifications (Telegram, Slack, Discord) with encrypted tokens in DB.
 */

import type { WebhookConfig } from "@prisma/client";

import { encryptAesGcm, decryptAesGcm } from "@/lib/crypto/field-crypto";
import { getEnv } from "@/lib/env";
import { webhookConfigRepository } from "@/lib/repositories/webhook-config.repository";

export type WebhookEvent =
  | "contact.new"
  | "testimonial.new"
  | "newsletter.new"
  | "case_study.published"
  | "blog.published";

type TelegramCfg = {
  enabled?: boolean;
  chatId?: string;
  botTokenEnc?: string;
};

type SlackCfg = { enabled?: boolean; webhookUrlEnc?: string };
type DiscordCfg = { enabled?: boolean; webhookUrlEnc?: string };

function fieldSecret(): string {
  try {
    return getEnv().SESSION_SECRET;
  } catch {
    if (!process.env.SESSION_SECRET) {
      throw new Error("SESSION_SECRET is required but missing");
    }
    return process.env.SESSION_SECRET;
  }
}

export function encryptSecretField(plain: string): string {
  return encryptAesGcm(plain, fieldSecret());
}

export function decryptSecretField(enc: string): string {
  return decryptAesGcm(enc, fieldSecret());
}

function mask(s: string): string {
  if (s.length <= 6) return "****";
  return `…${s.slice(-4)}`;
}

export function normalizeTelegramForSave(input: {
  enabled: boolean;
  chatId: string;
  botToken: string;
}): TelegramCfg {
  const botToken = input.botToken.trim();
  return {
    enabled: input.enabled,
    chatId: input.chatId.trim() || undefined,
    botTokenEnc: botToken ? encryptSecretField(botToken) : undefined,
  };
}

export function telegramToAdminDto(t: TelegramCfg | null): {
  enabled: boolean;
  chatId: string;
  botTokenMasked: string;
} {
  if (!t) return { enabled: false, chatId: "", botTokenMasked: "" };
  let masked = "";
  if (t.botTokenEnc) {
    try {
      masked = mask(decryptSecretField(t.botTokenEnc));
    } catch {
      masked = "••••";
    }
  }
  return {
    enabled: !!t.enabled,
    chatId: t.chatId ?? "",
    botTokenMasked: masked,
  };
}

export function formatMessage(event: WebhookEvent, data: Record<string, unknown>): string {
  const site = (() => {
    try {
      return getEnv().NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
    } catch {
      return "";
    }
  })();
  switch (event) {
    case "contact.new":
      return [
        "🔔 Yeni Müraciət",
        "─────────────────",
        `👤 Ad: ${String(data.name ?? "")}`,
        `📧 Email: ${String(data.email ?? "")}`,
        `📝 Mövzu: ${String(data.subject ?? "")}`,
        "─────────────────",
        site ? `Admin: ${site}/admin/leads` : "",
      ]
        .filter(Boolean)
        .join("\n");
    case "testimonial.new":
      return [
        "🔔 Yeni rəy (gözləmədə)",
        `👤 ${String(data.name ?? "")}`,
        site ? `Admin: ${site}/admin/testimonials` : "",
      ].join("\n");
    case "newsletter.new":
      return [`🔔 Yeni newsletter abunəçi`, `📧 ${String(data.email ?? "")}`].join("\n");
    case "blog.published":
      return [`📰 Blog dərc edildi`, `🔗 ${String(data.slug ?? "")}`, String(data.title ?? "")].join(
        "\n",
      );
    case "case_study.published":
      return [
        `📁 Case study dərc edildi`,
        `🔗 ${String(data.slug ?? "")}`,
        String(data.title ?? ""),
      ].join("\n");
    default:
      return JSON.stringify({ event, data });
  }
}

async function sendTelegram(botToken: string, chatId: string, text: string): Promise<void> {
  const url = `https://api.telegram.org/bot${botToken}/sendMessage`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text }),
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`Telegram HTTP ${res.status}: ${t.slice(0, 200)}`);
  }
}

async function sendSlack(webhookUrl: string, text: string): Promise<void> {
  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) {
    throw new Error(`Slack HTTP ${res.status}`);
  }
}

async function sendDiscord(webhookUrl: string, content: string): Promise<void> {
  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  });
  if (!res.ok) {
    throw new Error(`Discord HTTP ${res.status}`);
  }
}

export async function sendWebhook(
  event: WebhookEvent,
  data: Record<string, unknown>,
): Promise<void> {
  let row: WebhookConfig | null = null;
  try {
    row = await webhookConfigRepository.get();
  } catch {
    return;
  }
  if (!row?.events?.includes(event)) return;

  const text = formatMessage(event, data);
  const tg = (row.telegram ?? null) as TelegramCfg | null;
  if (tg?.enabled && tg.chatId && tg.botTokenEnc) {
    try {
      const token = decryptSecretField(tg.botTokenEnc);
      await sendTelegram(token, tg.chatId, text);
    } catch {
      /* swallow — never break primary flow */
    }
  }

  const slack = (row.slack ?? null) as SlackCfg | null;
  if (slack?.enabled && slack.webhookUrlEnc) {
    try {
      await sendSlack(decryptSecretField(slack.webhookUrlEnc), text);
    } catch {
      /* ignore */
    }
  }

  const discord = (row.discord ?? null) as DiscordCfg | null;
  if (discord?.enabled && discord.webhookUrlEnc) {
    try {
      await sendDiscord(decryptSecretField(discord.webhookUrlEnc), text);
    } catch {
      /* ignore */
    }
  }
}

export const webhookService = {
  sendWebhook,
  encryptSecretField,
  decryptSecretField,
  normalizeTelegramForSave,
  telegramToAdminDto,
  formatMessage,
};
