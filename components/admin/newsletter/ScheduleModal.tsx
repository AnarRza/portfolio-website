"use client";

import { useState } from "react";

import { useToast } from "@/components/ToastProvider";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

export function ScheduleModal({
  open,
  campaignId,
  onClose,
  onScheduled,
}: {
  open: boolean;
  campaignId: string | null;
  onClose: () => void;
  onScheduled: () => void;
}) {
  const { toast } = useToast();
  const [dt, setDt] = useState("");
  const [busy, setBusy] = useState(false);

  const run = async () => {
    if (!campaignId || !dt) return;
    setBusy(true);
    try {
      const d = new Date(dt);
      const res = await fetch(`/api/admin/newsletter/campaigns/${campaignId}/schedule`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ scheduledAt: d.toISOString() }),
      });
      const j = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast(j.error ?? "Planlaşdırma alınmadı", "error");
        return;
      }
      toast("Planlaşdırıldı", "success");
      onScheduled();
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Kampaniya planı">
      <div className="space-y-3 text-sm">
        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300">
          Tarix və saat
          <input
            type="datetime-local"
            className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
            value={dt}
            onChange={(e) => setDt(e.target.value)}
          />
        </label>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Bağla
          </Button>
          <Button type="button" isLoading={busy} disabled={!dt} onClick={() => void run()}>
            Saxla
          </Button>
        </div>
      </div>
    </Modal>
  );
}
