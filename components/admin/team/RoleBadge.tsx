/**
 * @file RoleBadge.tsx
 * @description Colored role pill for admin team UI.
 */

"use client";

import type { AdminRole } from "@prisma/client";
import { FaCrown } from "react-icons/fa";

const styles: Record<AdminRole, string> = {
  SUPER_ADMIN: "bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-100",
  ADMIN: "bg-purple-100 text-purple-900 dark:bg-purple-900/40 dark:text-purple-100",
  EDITOR: "bg-blue-100 text-blue-900 dark:bg-blue-900/40 dark:text-blue-100",
  VIEWER: "bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-100",
};

export function RoleBadge({ role }: { role: AdminRole }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[role]}`}
    >
      {role === "SUPER_ADMIN" ? <FaCrown className="h-3 w-3" aria-hidden /> : null}
      {role}
    </span>
  );
}
