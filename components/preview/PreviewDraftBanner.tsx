"use client";

import { useMemo } from "react";
import { usePathname, useSearchParams } from "next/navigation";

import { Link } from "@/i18n/navigation";

function isDraftPreviewToken(raw: string | null): boolean {
  if (raw == null || raw.length < 20) return false;
  if (raw === "true" || raw === "1") return false;
  return true;
}

/**
 * Shown on the public site when `?preview=` holds a server-issued draft token (not blog/case-study `preview=true`).
 */
export default function PreviewDraftBanner() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const raw = searchParams.get("preview");
  const show = isDraftPreviewToken(raw);

  const adminHref = useMemo(() => {
    const path = pathname.replace(/^\/(az|en|ru)(?=\/|$)/, "");
    if (path.startsWith("/about")) return "/admin/about";
    return "/admin/home";
  }, [pathname]);

  if (!show) return null;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-[110] flex justify-center px-3 pt-3"
      role="status"
    >
      <div className="pointer-events-auto max-w-lg rounded-xl border border-amber-400/80 bg-amber-50 px-4 py-3 text-sm text-amber-950 shadow-lg dark:border-amber-600/60 dark:bg-amber-950/90 dark:text-amber-50">
        <div className="font-semibold">👁 Önizləmə rejimi</div>
        <p className="mt-1 text-xs opacity-90">
          Bu dəyişikliklər hələ saxlanmayıb; yalnız sizin brauzerinizdə müvəqqəti
          göstərilir.
        </p>
        <Link
          href={adminHref}
          className="mt-2 inline-flex rounded-lg bg-amber-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-800 dark:bg-amber-200 dark:text-amber-950 dark:hover:bg-amber-100"
        >
          Admin panelə qayıt
        </Link>
      </div>
    </div>
  );
}
