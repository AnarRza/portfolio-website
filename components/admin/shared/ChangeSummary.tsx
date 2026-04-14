"use client";

import { useMemo, useState } from "react";

import { deepDiff, labelFieldAz, type Change } from "@/lib/utils/diff";

export type ChangeSummaryProps = {
  baseline: unknown;
  current: unknown;
  onSave: () => void | Promise<void>;
  saving?: boolean;
  disabled?: boolean;
};

export default function ChangeSummary({
  baseline,
  current,
  onSave,
  saving = false,
  disabled = false,
}: ChangeSummaryProps) {
  const [open, setOpen] = useState(false);
  const changes = useMemo<Change[]>(
    () => deepDiff(baseline, current),
    [baseline, current],
  );

  return (
    <div className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-800 hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
        aria-expanded={open}
      >
        Dəyişikliklər ({changes.length})
        <span className="text-xs" aria-hidden>
          {open ? "▲" : "▼"}
        </span>
      </button>
      {open ? (
        <div className="absolute right-0 z-50 mt-2 w-[min(100vw-2rem,22rem)] rounded-xl border border-zinc-200 bg-white p-4 shadow-xl dark:border-zinc-600 dark:bg-zinc-900">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Dəyişdirilənlər
          </p>
          <ul className="max-h-64 space-y-3 overflow-y-auto text-sm">
            {changes.length === 0 ? (
              <li className="text-zinc-500 dark:text-zinc-400">Dəyişiklik yoxdur</li>
            ) : (
              changes.slice(0, 40).map((c) => (
                <li key={c.field} className="border-b border-zinc-100 pb-2 last:border-0 dark:border-zinc-800">
                  <div className="font-medium text-zinc-800 dark:text-zinc-100">
                    {labelFieldAz(c.field)}
                  </div>
                  <div className="mt-1 space-y-0.5 font-mono text-[11px] text-zinc-600 dark:text-zinc-300">
                    <div>
                      <span className="text-red-600 dark:text-red-400">−</span>{" "}
                      <span className="break-all">{c.oldValue}</span>
                    </div>
                    <div>
                      <span className="text-emerald-600 dark:text-emerald-400">+</span>{" "}
                      <span className="break-all">{c.newValue}</span>
                    </div>
                  </div>
                </li>
              ))
            )}
          </ul>
          {changes.length > 40 ? (
            <p className="mt-2 text-xs text-zinc-500">+ daha çox…</p>
          ) : null}
          <div className="mt-4 flex justify-end gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium dark:border-zinc-600"
            >
              İptal
            </button>
            <button
              type="button"
              disabled={disabled || saving || changes.length === 0}
              onClick={() => void onSave()}
              className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
            >
              Saxla ({changes.length})
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
