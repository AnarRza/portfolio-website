"use client";

import { createPortal } from "react-dom";
import { useEffect } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
};

const ROWS: { keys: string; label: string; section?: string }[] = [
  { keys: "Ctrl+K / ⌘K", label: "Axtarış", section: "Ümumi" },
  { keys: "G sonra H", label: "Ana Səhifə admin", section: "Ümumi" },
  { keys: "G sonra B", label: "Blog", section: "Ümumi" },
  { keys: "G sonra C", label: "Keislər", section: "Ümumi" },
  { keys: "G sonra L", label: "Müraciətlər", section: "Ümumi" },
  { keys: "Ctrl+S", label: "Saxla (redaktorlarda)", section: "Redaktə" },
  { keys: "Ctrl+Z", label: "Geri al (redaktorlarda)", section: "Redaktə" },
  { keys: "Esc", label: "Bağla / İptal", section: "Redaktə" },
];

export function KeyboardShortcutsModal({ open, onClose }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex items-start justify-center bg-black/50 p-4 pt-[10vh]"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="kbd-shortcuts-title"
        className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-5 shadow-2xl dark:border-gray-700 dark:bg-gray-900"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2
            id="kbd-shortcuts-title"
            className="text-lg font-bold text-gray-900 dark:text-white"
          >
            ⌨️ Qısayollar
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-sm text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            Bağla
          </button>
        </div>
        <div className="max-h-[60vh] space-y-4 overflow-y-auto text-sm">
          {["Ümumi", "Redaktə"].map((sec) => (
            <div key={sec}>
              <p className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-400">
                {sec}
              </p>
              <ul className="space-y-2">
                {ROWS.filter((r) => r.section === sec).map((r) => (
                  <li
                    key={r.keys + r.label}
                    className="flex items-center justify-between gap-3 rounded-lg border border-gray-100 px-3 py-2 dark:border-gray-800"
                  >
                    <kbd className="shrink-0 rounded border border-gray-200 bg-gray-50 px-2 py-1 font-mono text-xs text-gray-700 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200">
                      {r.keys}
                    </kbd>
                    <span className="text-right text-gray-700 dark:text-gray-200">
                      {r.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
}
