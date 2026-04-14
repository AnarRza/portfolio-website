"use client";

import Link from "next/link";

import SiteStructurePreview from "@/components/admin/shared/SiteStructurePreview";
import { formatAuditActionAz } from "@/lib/admin/audit-action-labels";
import { formatRelativeTimeAz } from "@/lib/admin/format-relative-time-az";
import AdminLayout from "@/components/layout/AdminLayout";

export type AdminAuditRowDto = {
  id: string;
  action: string;
  target: string | null;
  createdAt: string;
};

type Props = {
  locale: string;
  auditRows: AdminAuditRowDto[];
  canSeeAuditLog: boolean;
  leadNew: number | null;
  leadThisWeek: number | null;
  pendingTestimonials: number;
  pendingNewsletter: number;
};

export default function AdminHomeRootClient({
  locale,
  auditRows,
  canSeeAuditLog,
  leadNew,
  leadThisWeek,
  pendingTestimonials,
  pendingNewsletter,
}: Props) {
  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
              Admin Panel
            </h1>
            <p className="mt-1 text-gray-600 dark:text-gray-300">
              Statistika, son fəaliyyət və sayt strukturu
            </p>
          </div>
          <Link
            href={`/${locale}/admin/dashboard`}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-800 shadow-sm transition-colors hover:border-primary hover:text-primary dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:hover:border-primary"
          >
            Dashboard →
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              Son fəaliyyət
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {leadThisWeek !== null && leadThisWeek > 0 ? (
                <li className="flex gap-2 rounded-lg border border-gray-100 px-3 py-2 dark:border-gray-700">
                  <span aria-hidden>📧</span>
                  <span className="text-gray-800 dark:text-gray-100">
                    {leadThisWeek} yeni müraciət — bu həftə
                  </span>
                </li>
              ) : null}
              {auditRows.length === 0 ? (
                <li className="text-gray-500 dark:text-gray-400">
                  Audit qeydi yoxdur və ya giriş icazəsi yoxdur.
                </li>
              ) : (
                auditRows.map((row) => {
                  const { icon, text } = formatAuditActionAz(row.action);
                  return (
                    <li
                      key={row.id}
                      className="flex gap-2 rounded-lg border border-gray-100 px-3 py-2 dark:border-gray-700"
                    >
                      <span aria-hidden>{icon}</span>
                      <div className="min-w-0 flex-1">
                        <p className="text-gray-800 dark:text-gray-100">
                          {text}
                          {row.target ? (
                            <span className="text-gray-500 dark:text-gray-400">
                              {" "}
                              · <span className="font-mono text-xs">{row.target}</span>
                            </span>
                          ) : null}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {formatRelativeTimeAz(row.createdAt)}
                        </p>
                      </div>
                    </li>
                  );
                })
              )}
            </ul>
            {canSeeAuditLog ? (
              <Link
                href={`/${locale}/admin/audit-log`}
                className="mt-3 inline-block text-xs font-semibold text-primary hover:underline"
              >
                Bütün audit log →
              </Link>
            ) : null}
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              Gözləyən işlər
            </h2>
            <div className="mt-3 space-y-2">
              <Link
                href={`/${locale}/admin/testimonials`}
                className="flex items-center justify-between gap-2 rounded-lg border border-amber-100 bg-amber-50/80 px-3 py-3 text-sm font-medium text-amber-950 transition-colors hover:bg-amber-100 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-50 dark:hover:bg-amber-950/50"
              >
                <span className="flex items-center gap-2">
                  <span aria-hidden>⏳</span>
                  Gözləyən rəylər
                </span>
                <span className="flex items-center gap-1 font-bold">
                  [{pendingTestimonials}] →
                </span>
              </Link>
              {leadNew !== null ? (
                <Link
                  href={`/${locale}/admin/leads`}
                  className="flex items-center justify-between gap-2 rounded-lg border border-blue-100 bg-blue-50/80 px-3 py-3 text-sm font-medium text-blue-950 transition-colors hover:bg-blue-100 dark:border-blue-900/40 dark:bg-blue-950/30 dark:text-blue-50 dark:hover:bg-blue-950/50"
                >
                  <span className="flex items-center gap-2">
                    <span aria-hidden>📧</span>
                    Oxunmamış müraciətlər
                  </span>
                  <span className="flex items-center gap-1 font-bold">
                    [{leadNew}] →
                  </span>
                </Link>
              ) : null}
              <Link
                href={`/${locale}/admin/newsletter`}
                className="flex items-center justify-between gap-2 rounded-lg border border-violet-100 bg-violet-50/80 px-3 py-3 text-sm font-medium text-violet-950 transition-colors hover:bg-violet-100 dark:border-violet-900/40 dark:bg-violet-950/30 dark:text-violet-50 dark:hover:bg-violet-950/50"
              >
                <span className="flex items-center gap-2">
                  <span aria-hidden>📰</span>
                  Newsletter abunəçilər
                </span>
                <span className="flex items-center gap-1 font-bold">
                  [{pendingNewsletter}] →
                </span>
              </Link>
            </div>
          </section>
        </div>

        <SiteStructurePreview />
      </div>
    </AdminLayout>
  );
}
