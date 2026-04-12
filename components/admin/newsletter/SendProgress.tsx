"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

import { useToast } from "@/components/ToastProvider";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

export function SendProgress({
  open,
  campaignId,
  onClose,
  onComplete,
}: {
  open: boolean;
  campaignId: string | null;
  onClose: () => void;
  onComplete: () => void;
}) {
  const { toast } = useToast();
  const reduce = useReducedMotion();
  const [sent, setSent] = useState(0);
  const [total, setTotal] = useState(0);
  const [done, setDone] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const cancelled = useRef(false);

  useEffect(() => {
    cancelled.current = false;
    if (!open || !campaignId) return;
    setSent(0);
    setTotal(0);
    setDone(false);
    setFailed(null);

    (async () => {
      while (!cancelled.current) {
        const res = await fetch(`/api/admin/newsletter/campaigns/${campaignId}/send`, {
          method: "POST",
          credentials: "include",
        });
        const j = (await res.json().catch(() => ({}))) as {
          error?: string;
          sentCount?: number;
          total?: number;
          done?: boolean;
        };
        if (!res.ok) {
          setFailed(j.error ?? "Göndərmə xətası");
          toast(j.error ?? "Send failed", "error");
          return;
        }
        setSent(j.sentCount ?? 0);
        setTotal(j.total ?? 0);
        if (j.done) {
          setDone(true);
          onComplete();
          return;
        }
      }
    })();

    return () => {
      cancelled.current = true;
    };
  }, [open, campaignId, onComplete, toast]);

  const pct = total > 0 ? Math.min(100, Math.round((sent / total) * 100)) : 0;

  const retry = () => {
    setFailed(null);
    setDone(false);
    if (!campaignId) return;
    cancelled.current = false;
    void (async () => {
      while (!cancelled.current) {
        const res = await fetch(`/api/admin/newsletter/campaigns/${campaignId}/send`, {
          method: "POST",
          credentials: "include",
        });
        const j = (await res.json().catch(() => ({}))) as {
          error?: string;
          sentCount?: number;
          total?: number;
          done?: boolean;
        };
        if (!res.ok) {
          setFailed(j.error ?? "Göndərmə xətası");
          return;
        }
        setSent(j.sentCount ?? 0);
        setTotal(j.total ?? 0);
        if (j.done) {
          setDone(true);
          onComplete();
          return;
        }
      }
    })();
  };

  return (
    <Modal open={open} onClose={done || failed ? onClose : () => {}} title="Göndərmə">
      <div className="flex flex-col items-center gap-4 py-4 text-center">
        <div className="relative h-28 w-28">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 36 36">
            <path
              className="text-gray-200 dark:text-gray-700"
              stroke="currentColor"
              strokeWidth="3"
              fill="none"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
            <path
              className="text-primary"
              stroke="currentColor"
              strokeWidth="3"
              strokeDasharray={`${pct}, 100`}
              fill="none"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center text-sm font-bold text-gray-900 dark:text-white">
            {pct}%
          </div>
        </div>
        <p className="text-sm text-gray-700 dark:text-gray-200">
          {sent} / {total || "…"} göndərildi
        </p>
        {done ? (
          <motion.div
            initial={reduce ? undefined : { scale: 0.8, opacity: 0 }}
            animate={reduce ? undefined : { scale: 1, opacity: 1 }}
            className="text-lg font-semibold text-emerald-600"
          >
            Uğurla göndərildi!
          </motion.div>
        ) : null}
        {failed ? (
          <div className="space-y-2">
            <p className="text-sm text-red-600">{failed}</p>
            <Button type="button" onClick={retry}>
              Yenidən cəhd
            </Button>
          </div>
        ) : null}
        {done || failed ? (
          <Button type="button" variant="primary" onClick={onClose}>
            Bağla
          </Button>
        ) : null}
      </div>
    </Modal>
  );
}
