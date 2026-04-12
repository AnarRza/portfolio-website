/**
 * @file CaseStudiesTable.tsx
 * @description Admin table for case studies with status styling and row actions.
 *
 * WHY: Dense overview for editors; mirrors leads/testimonials table density.
 * HOW: Pure presentation; parent supplies `rows` + callbacks.
 * ALTERNATIVES: Card grid (rejected: user asked for columns + operations).
 *
 * @dependencies next/image, next/link, react-icons/fa
 * @sideEffects none
 */

"use client";

import type { CaseStudyStatus } from "@prisma/client";
import Image from "next/image";
import Link from "next/link";
import { FaBriefcase, FaEdit, FaTrash } from "react-icons/fa";

import type { CaseStudyAdminRow } from "@/lib/services/case-study.service";

type Props = {
  locale: string;
  rows: CaseStudyAdminRow[];
  busyId: string | null;
  onDelete: (id: string) => void;
};

function borderForStatus(s: CaseStudyStatus): string {
  if (s === "DRAFT") return "border-l-4 border-l-amber-400";
  if (s === "PUBLISHED") return "border-l-4 border-l-emerald-500";
  return "border-l-4 border-l-transparent opacity-60";
}

export function CaseStudiesTable({
  locale,
  rows,
  busyId,
  onDelete,
}: Props) {
  if (!rows.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 py-16 text-center dark:border-gray-600">
        <FaBriefcase className="mb-3 text-4xl text-gray-400" />
        <p className="text-gray-600 dark:text-gray-300">
          Hələ heç bir case study yoxdur
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase dark:border-gray-700 dark:bg-gray-800">
          <tr>
            <th className="px-3 py-2">Cover</th>
            <th className="px-3 py-2">Başlıq</th>
            <th className="px-3 py-2">Müştəri</th>
            <th className="px-3 py-2">Status</th>
            <th className="px-3 py-2">Featured</th>
            <th className="px-3 py-2">Xidmətlər</th>
            <th className="px-3 py-2">Tarix</th>
            <th className="px-3 py-2">Əməliyyat</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr
              key={r.id}
              className={`group border-b border-gray-100 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-800/60 ${borderForStatus(r.status)} ${r.status === "ARCHIVED" ? "opacity-60" : ""}`}
            >
              <td className="px-3 py-2">
                <div className="relative h-10 w-14 overflow-hidden rounded bg-gray-100 dark:bg-gray-700">
                  {r.coverImage ? (
                    <Image
                      src={r.coverImage}
                      alt=""
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  ) : null}
                </div>
              </td>
              <td className="max-w-[200px] px-3 py-2 font-medium text-gray-900 dark:text-white">
                <span className="line-clamp-2">{r.titleAz}</span>
              </td>
              <td className="px-3 py-2 text-gray-600 dark:text-gray-300">
                {r.clientAz ?? "—"}
              </td>
              <td className="px-3 py-2">
                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold dark:bg-gray-800">
                  {r.status}
                </span>
              </td>
              <td className="px-3 py-2">{r.featured ? "✓" : "—"}</td>
              <td className="max-w-[160px] px-3 py-2">
                <div className="flex flex-wrap gap-1">
                  {r.services.slice(0, 3).map((s) => (
                    <span
                      key={s}
                      className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </td>
              <td className="whitespace-nowrap px-3 py-2 text-xs text-gray-500">
                {new Date(r.updatedAt).toLocaleDateString("az-AZ")}
              </td>
              <td className="px-3 py-2">
                <div className="flex gap-2 opacity-80 transition-opacity group-hover:opacity-100">
                  <Link
                    href={`/${locale}/admin/case-studies/${r.id}/edit`}
                    className="inline-flex items-center gap-1 rounded border border-gray-200 px-2 py-1 text-xs hover:border-primary dark:border-gray-600"
                  >
                    <FaEdit /> Redaktə
                  </Link>
                  <button
                    type="button"
                    disabled={busyId === r.id}
                    className="inline-flex items-center gap-1 rounded border border-red-200 px-2 py-1 text-xs text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950/40"
                    onClick={() => {
                      if (
                        typeof window !== "undefined" &&
                        window.confirm("Case study silinsin?")
                      ) {
                        onDelete(r.id);
                      }
                    }}
                  >
                    <FaTrash /> Sil
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
