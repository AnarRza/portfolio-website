"use client";

import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { FaSearch } from "react-icons/fa";

import { formatAuditActionAz } from "@/lib/admin/audit-action-labels";
import { formatRelativeTimeAz } from "@/lib/admin/format-relative-time-az";
import type { AdminNavItemDto } from "@/lib/auth/admin-nav";

type AuditRow = {
  id: string;
  action: string;
  target: string | null;
  createdAt: string;
};

type SearchRow =
  | {
      kind: "nav";
      id: string;
      title: string;
      subtitle: string;
      href: string;
    }
  | {
      kind: "quick";
      id: string;
      title: string;
      subtitle: string;
      href: string;
    }
  | {
      kind: "audit";
      id: string;
      title: string;
      subtitle: string;
      href: string;
    };

function norm(s: string): string {
  return s.trim().toLowerCase();
}

type Props = {
  locale: string;
  navItems: AdminNavItemDto[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export default function AdminSearch({
  locale,
  navItems,
  open,
  onOpenChange,
}: Props) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [auditRows, setAuditRows] = useState<AuditRow[]>([]);
  const [highlight, setHighlight] = useState(0);

  const quickRows = useMemo<SearchRow[]>(
    () => [
      {
        kind: "quick",
        id: "quick-blog-new",
        title: "Yeni blog yazısı",
        subtitle: "Tez keçid",
        href: `/${locale}/admin/blog/new`,
      },
      {
        kind: "quick",
        id: "quick-case-new",
        title: "Yeni case study",
        subtitle: "Tez keçid",
        href: `/${locale}/admin/case-studies/new`,
      },
    ],
    [locale],
  );

  const navRows = useMemo<SearchRow[]>(
    () =>
      navItems.map((item) => ({
        kind: "nav" as const,
        id: `nav-${item.path}`,
        title: item.label,
        subtitle: "Admin səhifə",
        href: item.href,
      })),
    [navItems],
  );

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    (async () => {
      const res = await fetch("/api/admin/audit-log?page=1", {
        credentials: "include",
      });
      if (!res.ok) return;
      const j = (await res.json()) as { rows?: AuditRow[] };
      if (!cancelled && Array.isArray(j.rows)) {
        setAuditRows(j.rows.slice(0, 12));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setHighlight(0);
    const id = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(id);
  }, [open]);

  const auditSearchRows = useMemo<SearchRow[]>(() => {
    return auditRows.map((r) => {
      const { icon, text } = formatAuditActionAz(r.action);
      return {
        kind: "audit" as const,
        id: `audit-${r.id}`,
        title: `${icon} ${text}`,
        subtitle: formatRelativeTimeAz(r.createdAt),
        href: `/${locale}/admin/audit-log`,
      };
    });
  }, [auditRows, locale]);

  const filtered = useMemo(() => {
    const q = norm(query);
    const pool: SearchRow[] = [...quickRows, ...navRows, ...auditSearchRows];
    if (!q) return pool;
    return pool.filter(
      (r) =>
        norm(r.title).includes(q) ||
        norm(r.subtitle).includes(q) ||
        norm(r.href).includes(q),
    );
  }, [auditSearchRows, navRows, query, quickRows]);

  useEffect(() => {
    setHighlight((h) => {
      if (filtered.length === 0) return 0;
      return Math.min(h, filtered.length - 1);
    });
  }, [filtered.length]);

  const go = useCallback(
    (href: string) => {
      onOpenChange(false);
      router.push(href);
    },
    [onOpenChange, router],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onOpenChange, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onOpenChange(false);
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setHighlight((h) => (filtered.length ? (h + 1) % filtered.length : 0));
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlight((h) =>
          filtered.length ? (h - 1 + filtered.length) % filtered.length : 0,
        );
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [filtered.length, onOpenChange, open]);

  useEffect(() => {
    if (!open) return;
    const el = listRef.current?.querySelector<HTMLElement>(
      `[data-search-index="${highlight}"]`,
    );
    el?.scrollIntoView({ block: "nearest" });
  }, [highlight, open]);

  return (
    open && typeof document !== "undefined" ? (
      createPortal(
        <div
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/50 p-4 pt-[12vh]"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onOpenChange(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-search-title"
            className="flex max-h-[min(70vh,560px)] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-900"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <h2 id="admin-search-title" className="sr-only">
              Admin axtarış
            </h2>
            <div className="border-b border-gray-200 p-3 dark:border-gray-700">
              <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 dark:border-gray-600 dark:bg-gray-800">
                <FaSearch className="h-4 w-4 text-gray-400" aria-hidden />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && filtered[highlight]) {
                      e.preventDefault();
                      go(filtered[highlight].href);
                    }
                  }}
                  placeholder="Səhifə, əməliyyat və ya keçid axtarın…"
                  className="min-w-0 flex-1 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400 dark:text-white"
                  autoComplete="off"
                  autoCorrect="off"
                />
                <button
                  type="button"
                  className="text-xs text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
                  onClick={() => onOpenChange(false)}
                >
                  Esc
                </button>
              </div>
            </div>
            <div
              ref={listRef}
              className="min-h-0 flex-1 overflow-y-auto p-2 text-sm"
            >
              {filtered.length === 0 ? (
                <p className="px-2 py-6 text-center text-gray-500 dark:text-gray-400">
                  Nəticə yoxdur
                </p>
              ) : (
                <ul className="space-y-0.5">
                  {filtered.map((row, idx) => (
                    <li key={row.id}>
                      <button
                        type="button"
                        data-search-index={idx}
                        onMouseEnter={() => setHighlight(idx)}
                        onClick={() => go(row.href)}
                        className={`flex w-full flex-col rounded-lg px-3 py-2 text-left transition-colors ${
                          idx === highlight
                            ? "bg-primary/15 text-primary"
                            : "text-gray-800 hover:bg-gray-100 dark:text-gray-100 dark:hover:bg-gray-800"
                        }`}
                      >
                        <span className="font-medium">{row.title}</span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {row.subtitle}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="border-t border-gray-200 px-3 py-2 text-[10px] text-gray-400 dark:border-gray-700">
              ↑↓ seç · Enter keç · Esc bağla
            </div>
          </div>
        </div>,
        document.body,
      )
    ) : null
  );
}
