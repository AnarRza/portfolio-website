/**
 * @file StatusActions.tsx
 * @description Status transition buttons for case study CRM rows and editor toolbar.
 *
 * WHY: Centralizes allowed transitions (draft/published/archived) per product rules.
 * HOW: PATCH `/api/admin/case-studies/[id]` with `{ action }`.
 * ALTERNATIVES: Single `status` enum PATCH (rejected: explicit actions match audit semantics).
 *
 * @dependencies react
 * @sideEffects fetch PATCH
 */

"use client";

import type { CaseStudyStatus } from "@prisma/client";

import { Button } from "@/components/ui/button";

type Props = {
  id: string;
  status: CaseStudyStatus;
  busy: boolean;
  onDone: (nextStatus?: CaseStudyStatus) => void;
  onError: (msg: string) => void;
};

export function StatusActions({ id, status, busy, onDone, onError }: Props) {
  const run = async (action: "publish" | "archive" | "draft") => {
    const res = await fetch(`/api/admin/case-studies/${id}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (!res.ok) {
      const j = (await res.json()) as { error?: string };
      onError(j.error ?? "Əməliyyat alınmadı");
      return;
    }
    const j = (await res.json()) as { data?: { status?: CaseStudyStatus } };
    onDone(j.data?.status);
  };

  return (
    <div className="flex flex-wrap gap-2">
      {status === "DRAFT" ? (
        <>
          <Button
            type="button"
            size="sm"
            className="bg-emerald-600 text-white hover:bg-emerald-700"
            disabled={busy}
            onClick={() => void run("publish")}
          >
            Yayımla
          </Button>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={busy}
            onClick={() => void run("archive")}
          >
            Arxivlə
          </Button>
        </>
      ) : null}
      {status === "PUBLISHED" ? (
        <>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={busy}
            onClick={() => void run("archive")}
          >
            Arxivlə
          </Button>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={busy}
            onClick={() => void run("draft")}
          >
            Draft-a qaytar
          </Button>
        </>
      ) : null}
      {status === "ARCHIVED" ? (
        <Button
          type="button"
          size="sm"
          variant="secondary"
          disabled={busy}
          onClick={() => void run("draft")}
        >
          Bərpa et (Draft)
        </Button>
      ) : null}
    </div>
  );
}
