/**
 * @file LeadSlideOver.tsx
 * @description Right-hand 480px drawer: full lead, inline status/priority, admin note (blur-save), audit list.
 *
 * WHY: Keeps list context while editing one record (vs full-page navigation).
 * HOW: `AnimatePresence` + `motion.aside`; admin note saves on blur to avoid effect/`patch` dependency loops.
 * ALTERNATIVES: Debounced PATCH via `useEffect` (rejected: easy to create unstable dependency cycles with `patch`).
 *
 * @dependencies framer-motion, react, @/components/ToastProvider, @/lib/validations/lead.schema
 * @sideEffects fetch PATCH/GET, toast on error
 */

"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { SubmissionStatus } from "@prisma/client";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { useToast } from "@/components/ToastProvider";
import {
  adminErrorToastPayloadWithSession,
  mapDataFetchApiError,
  mapFormSaveApiError,
} from "@/lib/utils/admin-errors";
import type {
  LeadAdminDto,
  LeadAuditEntry,
} from "@/lib/services/contact.service";
import { LEAD_PRIORITIES, SUBMISSION_STATUSES } from "@/lib/validations/lead.schema";

import { PriorityBadge } from "./PriorityBadge";
import { StatusBadge } from "./StatusBadge";

type Detail = { lead: LeadAdminDto; history: LeadAuditEntry[] };

export function LeadSlideOver({
  leadId,
  onClose,
  onChanged,
}: {
  leadId: string | null;
  onClose: () => void;
  onChanged: () => void;
}) {
  const params = useParams();
  const locale = typeof params?.locale === "string" ? params.locale : "az";
  const { toast } = useToast();
  const reduceMotion = useReducedMotion();
  const [detail, setDetail] = useState<Detail | null>(null);
  const [note, setNote] = useState("");

  const load = useCallback(async () => {
    if (!leadId) {
      setDetail(null);
      return;
    }
    const res = await fetch(`/api/admin/leads/${leadId}`, {
      credentials: "include",
    });
    if (!res.ok) {
      const j = (await res.json().catch(() => ({}))) as { error?: string };
      const b = mapDataFetchApiError(j.error, res.status);
      toast(adminErrorToastPayloadWithSession(b, { httpStatus: res.status, locale }), "error");
      return;
    }
    const data = (await res.json()) as Detail;
    setDetail(data);
    setNote(data.lead.adminNote ?? "");
  }, [leadId, locale, toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const patch = useCallback(
    async (body: Record<string, unknown>) => {
      if (!leadId) return;
      const res = await fetch(`/api/admin/leads/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        const b = mapFormSaveApiError(j.error ?? "Server error", { httpStatus: res.status });
        toast(adminErrorToastPayloadWithSession(b, { httpStatus: res.status, locale }), "error");
        return;
      }
      const j = (await res.json()) as { lead: LeadAdminDto };
      setDetail((d) =>
        d ? { lead: j.lead, history: d.history } : { lead: j.lead, history: [] },
      );
      setNote(j.lead.adminNote ?? "");
      onChanged();
    },
    [leadId, locale, onChanged, toast],
  );

  async function saveNoteIfDirty() {
    if (!detail) return;
    const prev = detail.lead.adminNote ?? "";
    if (note === prev) return;
    await patch({ adminNote: note });
  }

  return (
    <AnimatePresence>
      {leadId ? (
        <>
          <motion.button
            type="button"
            aria-label="Close panel"
            className="fixed inset-0 z-40 bg-black/40"
            initial={reduceMotion ? undefined : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            role="dialog"
            aria-modal
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-[480px] flex-col border-l border-gray-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-900"
            initial={reduceMotion ? undefined : { x: "100%" }}
            animate={{ x: 0 }}
            exit={reduceMotion ? undefined : { x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
          >
            <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Lead detail
              </h2>
              <button
                type="button"
                className="rounded-lg px-2 py-1 text-sm text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                onClick={onClose}
              >
                Close
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 text-sm">
              {!detail ? (
                <div className="space-y-2 animate-pulse">
                  <div className="h-4 w-2/3 rounded bg-gray-200 dark:bg-gray-700" />
                  <div className="h-4 w-full rounded bg-gray-200 dark:bg-gray-700" />
                  <div className="h-4 w-5/6 rounded bg-gray-200 dark:bg-gray-700" />
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {detail.lead.name}
                    </p>
                    <p className="text-gray-600 dark:text-gray-300">
                      {detail.lead.email}
                    </p>
                    {detail.lead.phone ? (
                      <p className="text-gray-600 dark:text-gray-300">
                        {detail.lead.phone}
                      </p>
                    ) : null}
                    {detail.lead.company ? (
                      <p className="text-gray-600 dark:text-gray-300">
                        {detail.lead.company}
                      </p>
                    ) : null}
                    <a
                      className="inline-block text-primary underline"
                      href={`mailto:${detail.lead.email}`}
                    >
                      Email göndər
                    </a>
                  </div>

                  <div className="mt-4">
                    <p className="mb-1 text-xs font-medium uppercase text-gray-500">
                      Subject
                    </p>
                    <p className="text-gray-800 dark:text-gray-100">
                      {detail.lead.subject}
                    </p>
                  </div>

                  <div className="mt-4">
                    <p className="mb-1 text-xs font-medium uppercase text-gray-500">
                      Message
                    </p>
                    <pre className="whitespace-pre-wrap rounded-lg bg-gray-50 p-3 text-gray-800 dark:bg-gray-800 dark:text-gray-100">
                      {detail.lead.message}
                    </pre>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-3">
                    <div>
                      <p className="mb-1 text-xs font-medium uppercase text-gray-500">
                        Status
                      </p>
                      <select
                        className="rounded-lg border border-gray-300 bg-white px-2 py-1 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
                        value={detail.lead.status}
                        onChange={(e) =>
                          void patch({
                            status: e.target.value as SubmissionStatus,
                          })
                        }
                      >
                        {SUBMISSION_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <p className="mb-1 text-xs font-medium uppercase text-gray-500">
                        Priority
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {LEAD_PRIORITIES.map((p) => (
                          <button
                            key={p}
                            type="button"
                            className={`rounded-md px-2 py-1 text-xs font-medium ${
                              detail.lead.priority === p
                                ? "bg-primary text-white"
                                : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100"
                            }`}
                            onClick={() => void patch({ priority: p })}
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <StatusBadge status={detail.lead.status} />
                    <PriorityBadge priority={detail.lead.priority} />
                  </div>

                  <div className="mt-4">
                    <p className="mb-1 text-xs font-medium uppercase text-gray-500">
                      Admin note
                    </p>
                    <textarea
                      className="min-h-[100px] w-full rounded-lg border border-gray-300 bg-white p-2 text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      onBlur={() => void saveNoteIfDirty()}
                    />
                  </div>

                  <div className="mt-6 border-t border-gray-200 pt-4 dark:border-gray-700">
                    <p className="mb-2 text-xs font-medium uppercase text-gray-500">
                      Audit history
                    </p>
                    <ul className="space-y-2 text-xs text-gray-600 dark:text-gray-300">
                      {detail.history.length === 0 ? (
                        <li>No entries yet.</li>
                      ) : (
                        detail.history.map((h) => (
                          <li
                            key={`${h.at}-${h.action}-${h.adminId}`}
                            className="rounded bg-gray-50 p-2 dark:bg-gray-800/80"
                          >
                            <span className="font-mono text-[10px] text-gray-400">
                              {h.at}
                            </span>{" "}
                            <span className="font-semibold">{h.action}</span> by{" "}
                            {h.adminId}
                            {h.fromStatus || h.toStatus ? (
                              <span>
                                {" "}
                                ({h.fromStatus ?? "?"} → {h.toStatus ?? "?"})
                              </span>
                            ) : null}
                          </li>
                        ))
                      )}
                    </ul>
                  </div>
                </>
              )}
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}
