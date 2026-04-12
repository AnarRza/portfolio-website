"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { CampaignEditor } from "@/components/admin/newsletter/CampaignEditor";
import { ScheduleModal } from "@/components/admin/newsletter/ScheduleModal";
import { TestEmailButton } from "@/components/admin/newsletter/TestEmailButton";
import LocalizedInput from "@/components/admin/shared/LocalizedInput";
import { useToast } from "@/components/ToastProvider";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

type L = { az: string; en: string; ru: string };

const empty = (): L => ({ az: "", en: "", ru: "" });

export function CampaignForm({
  open,
  campaignId,
  onClose,
  onUpdated,
  onRequestSend,
}: {
  open: boolean;
  campaignId: string | null;
  onClose: () => void;
  onUpdated: () => void;
  onRequestSend: (id: string) => void;
}) {
  const { toast } = useToast();
  const [subject, setSubject] = useState<L>(empty);
  const [preview, setPreview] = useState<L>(empty);
  const [content, setContent] = useState<L>({ az: "<p></p>", en: "<p></p>", ru: "<p></p>" });
  const [tab, setTab] = useState<keyof L>("az");
  const [status, setStatus] = useState<string>("DRAFT");
  const [targetLocale, setTargetLocale] = useState<string | null>(null);
  const [activeRecipients, setActiveRecipients] = useState(0);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const dirty = useRef(false);

  const load = useCallback(async () => {
    if (!campaignId) return;
    const res = await fetch(`/api/admin/newsletter/campaigns/${campaignId}`, {
      credentials: "include",
    });
    if (!res.ok) return;
    const c = (await res.json()) as Record<string, unknown>;
    setSubject({
      az: String(c.subjectAz ?? ""),
      en: String(c.subjectEn ?? ""),
      ru: String(c.subjectRu ?? ""),
    });
    setPreview({
      az: String(c.previewAz ?? ""),
      en: String(c.previewEn ?? ""),
      ru: String(c.previewRu ?? ""),
    });
    setContent({
      az: String(c.contentAz ?? "<p></p>"),
      en: String(c.contentEn ?? "<p></p>"),
      ru: String(c.contentRu ?? "<p></p>"),
    });
    setStatus(String(c.status ?? "DRAFT"));
    setTargetLocale((c.targetLocale as string | null) ?? null);
    setActiveRecipients(Number(c.activeRecipients ?? 0));
    dirty.current = false;
  }, [campaignId]);

  useEffect(() => {
    if (open && campaignId) void load();
  }, [open, campaignId, load]);

  const save = async () => {
    if (!campaignId) return;
    const res = await fetch(`/api/admin/newsletter/campaigns/${campaignId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        subjectAz: subject.az,
        subjectEn: subject.en || null,
        subjectRu: subject.ru || null,
        previewAz: preview.az || null,
        previewEn: preview.en || null,
        previewRu: preview.ru || null,
        contentAz: content.az,
        contentEn: content.en || null,
        contentRu: content.ru || null,
        targetLocale,
      }),
    });
    const j = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      toast(j.error ?? "Saxlanılmadı", "error");
      return;
    }
    dirty.current = false;
    toast("Saxlanıldı", "success");
    onUpdated();
  };

  const markDirty = () => {
    dirty.current = true;
  };

  const snapshot = useRef({ subject, preview, content, targetLocale });
  snapshot.current = { subject, preview, content, targetLocale };

  useEffect(() => {
    if (!open || !campaignId) return;
    const id = window.setInterval(async () => {
      if (!dirty.current) return;
      const s = snapshot.current;
      const res = await fetch(`/api/admin/newsletter/campaigns/${campaignId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          subjectAz: s.subject.az,
          subjectEn: s.subject.en || null,
          subjectRu: s.subject.ru || null,
          previewAz: s.preview.az || null,
          previewEn: s.preview.en || null,
          previewRu: s.preview.ru || null,
          contentAz: s.content.az,
          contentEn: s.content.en || null,
          contentRu: s.content.ru || null,
          targetLocale: s.targetLocale,
        }),
      });
      if (res.ok) {
        dirty.current = false;
        onUpdated();
      }
    }, 30_000);
    return () => window.clearInterval(id);
  }, [open, campaignId, onUpdated]);

  if (!campaignId) return null;

  return (
    <>
      <Modal open={open} onClose={onClose} title="Kampaniya" className="max-w-5xl">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <p className="text-xs text-gray-500">Status: {status}</p>
            <LocalizedInput label="Mövzu" value={subject} onChange={(v) => { setSubject(v); markDirty(); }} />
            <LocalizedInput
              label="Preview text"
              value={preview}
              onChange={(v) => { setPreview(v); markDirty(); }}
            />
            <div>
              <p className="mb-2 text-xs font-medium text-gray-600 dark:text-gray-300">Məzmun</p>
              <div className="mb-2 flex gap-1 border-b border-gray-200 dark:border-gray-700">
                {(["az", "en", "ru"] as const).map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    className={`px-3 py-1 text-xs font-semibold uppercase ${
                      tab === loc
                        ? "border-b-2 border-primary text-primary"
                        : "text-gray-400"
                    }`}
                    onClick={() => setTab(loc)}
                  >
                    {loc}
                  </button>
                ))}
              </div>
              <CampaignEditor
                editorKey={`${campaignId}-${tab}`}
                html={content[tab]}
                onChange={(h) => {
                  setContent((prev) => ({ ...prev, [tab]: h }));
                  markDirty();
                }}
              />
            </div>
            <button type="button" className="text-sm text-primary underline" onClick={() => void save()}>
              Draft saxla
            </button>
          </div>
          <div className="space-y-4 rounded-xl border border-gray-200 p-4 dark:border-gray-700 lg:col-span-4">
            <p className="text-sm font-medium text-gray-800 dark:text-gray-100">Hədəf məzmun dili</p>
            <div className="space-y-2 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="tl"
                  checked={targetLocale === null}
                  onChange={() => {
                    setTargetLocale(null);
                    markDirty();
                  }}
                />
                Default (AZ)
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="tl"
                  checked={targetLocale === "az"}
                  onChange={() => {
                    setTargetLocale("az");
                    markDirty();
                  }}
                />
                AZ
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="tl"
                  checked={targetLocale === "en"}
                  onChange={() => {
                    setTargetLocale("en");
                    markDirty();
                  }}
                />
                EN
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="tl"
                  checked={targetLocale === "ru"}
                  onChange={() => {
                    setTargetLocale("ru");
                    markDirty();
                  }}
                />
                RU
              </label>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Aktiv abunəçi: ~{activeRecipients}
            </p>
            <div className="flex flex-col gap-2">
              <TestEmailButton campaignId={campaignId} />
              <Button type="button" variant="secondary" onClick={() => setScheduleOpen(true)}>
                Planlaşdır
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={async () => {
                  await save();
                  onRequestSend(campaignId);
                }}
              >
                Göndər
              </Button>
            </div>
          </div>
        </div>
      </Modal>
      <ScheduleModal
        open={scheduleOpen}
        campaignId={campaignId}
        onClose={() => setScheduleOpen(false)}
        onScheduled={() => {
          onUpdated();
          void load();
        }}
      />
    </>
  );
}
