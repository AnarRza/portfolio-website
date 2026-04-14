"use client";

import { useCallback, useEffect, useState } from "react";

import AdminLayout from "@/components/layout/AdminLayout";

const EVENTS = [
  { id: "contact.new", label: "Yeni müraciət" },
  { id: "testimonial.new", label: "Yeni rəy" },
  { id: "newsletter.new", label: "Newsletter abunə" },
  { id: "blog.published", label: "Blog post" },
  { id: "case_study.published", label: "Case study" },
] as const;

export default function WebhooksSettingsPage() {
  const [events, setEvents] = useState<string[]>([]);
  const [tgEnabled, setTgEnabled] = useState(false);
  const [tgChat, setTgChat] = useState("");
  const [tgToken, setTgToken] = useState("");
  const [slackEnabled, setSlackEnabled] = useState(false);
  const [slackUrl, setSlackUrl] = useState("");
  const [discEnabled, setDiscEnabled] = useState(false);
  const [discUrl, setDiscUrl] = useState("");
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/webhooks", { credentials: "include" });
    if (!res.ok) return;
    const j = (await res.json()) as {
      data: {
        events: string[];
        telegram: { enabled: boolean; chatId: string };
        slack: { enabled?: boolean } | null;
        discord: { enabled?: boolean } | null;
      };
    };
    setEvents(j.data.events);
    setTgEnabled(j.data.telegram.enabled);
    setTgChat(j.data.telegram.chatId);
    setSlackEnabled(!!j.data.slack && !!(j.data.slack as { enabled?: boolean }).enabled);
    setDiscEnabled(!!j.data.discord && !!(j.data.discord as { enabled?: boolean }).enabled);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const save = async () => {
    setMsg("");
    const res = await fetch("/api/admin/webhooks", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        events,
        telegram: { enabled: tgEnabled, chatId: tgChat, botToken: tgToken },
        slack: { enabled: slackEnabled, webhookUrl: slackUrl || undefined },
        discord: { enabled: discEnabled, webhookUrl: discUrl || undefined },
      }),
    });
    setMsg(res.ok ? "Saxlanıldı" : "Xəta");
    setTgToken("");
    void load();
  };

  const testSend = async (platform: "telegram" | "slack" | "discord") => {
    await fetch("/api/admin/webhooks/test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ platform, event: "contact.new" }),
    });
  };

  const toggleEvent = (id: string) => {
    setEvents((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <AdminLayout>
      <div className="max-w-3xl space-y-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Webhooks</h1>
        {msg ? <p className="text-sm">{msg}</p> : null}

        <section className="rounded-lg bg-white dark:bg-gray-800 p-4 shadow space-y-2">
          <h2 className="font-semibold">Telegram</h2>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={tgEnabled} onChange={(e) => setTgEnabled(e.target.checked)} />
            Aktiv
          </label>
          <input
            className="w-full rounded border px-2 py-1 text-sm"
            placeholder="Bot token"
            value={tgToken}
            onChange={(e) => setTgToken(e.target.value)}
          />
          <input
            className="w-full rounded border px-2 py-1 text-sm"
            placeholder="Chat ID"
            value={tgChat}
            onChange={(e) => setTgChat(e.target.value)}
          />
          <button type="button" className="text-sm text-primary" onClick={() => void testSend("telegram")}>
            Test göndər
          </button>
        </section>

        <section className="rounded-lg bg-white dark:bg-gray-800 p-4 shadow space-y-2">
          <h2 className="font-semibold">Slack</h2>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={slackEnabled} onChange={(e) => setSlackEnabled(e.target.checked)} />
            Aktiv
          </label>
          <input
            className="w-full rounded border px-2 py-1 text-sm"
            placeholder="Webhook URL"
            value={slackUrl}
            onChange={(e) => setSlackUrl(e.target.value)}
          />
          <button type="button" className="text-sm text-primary" onClick={() => void testSend("slack")}>
            Test göndər
          </button>
        </section>

        <section className="rounded-lg bg-white dark:bg-gray-800 p-4 shadow space-y-2">
          <h2 className="font-semibold">Discord</h2>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={discEnabled} onChange={(e) => setDiscEnabled(e.target.checked)} />
            Aktiv
          </label>
          <input
            className="w-full rounded border px-2 py-1 text-sm"
            placeholder="Webhook URL"
            value={discUrl}
            onChange={(e) => setDiscUrl(e.target.value)}
          />
          <button type="button" className="text-sm text-primary" onClick={() => void testSend("discord")}>
            Test göndər
          </button>
        </section>

        <section className="rounded-lg bg-white dark:bg-gray-800 p-4 shadow space-y-2">
          <h2 className="font-semibold">Hadisələr</h2>
          {EVENTS.map((e) => (
            <label key={e.id} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={events.includes(e.id)}
                onChange={() => toggleEvent(e.id)}
              />
              {e.label}
            </label>
          ))}
        </section>

        <button type="button" className="rounded bg-primary px-4 py-2 text-white" onClick={() => void save()}>
          Saxla
        </button>
      </div>
    </AdminLayout>
  );
}
