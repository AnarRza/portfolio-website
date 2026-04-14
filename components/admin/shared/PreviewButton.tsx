"use client";

import { FaExternalLinkAlt } from "react-icons/fa";

export type PreviewButtonProps = {
  /** Public path without locale, e.g. `/` or `/blog/foo` */
  href: string;
  locale: string;
  label?: string;
  /** Anchor hash including `#`, e.g. `#hero` */
  section?: string;
  className?: string;
};

function buildHref(locale: string, path: string, section?: string): string {
  const p = path.startsWith("/") ? path : `/${path}`;
  const hash =
    section && section.length > 0
      ? section.startsWith("#")
        ? section
        : `#${section}`
      : "";
  return `/${locale}${p}${hash}`;
}

export default function PreviewButton({
  href,
  locale,
  label = "Saytda gör",
  section,
  className = "",
}: PreviewButtonProps) {
  const fullHref = buildHref(locale, href, section);

  return (
    <a
      href={fullHref}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-800 shadow-sm transition-colors hover:border-primary hover:text-primary dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:hover:border-primary dark:hover:text-primary ${className}`}
    >
      <span aria-hidden>👁</span>
      <span>{label}</span>
      <FaExternalLinkAlt className="h-3.5 w-3.5 opacity-70" aria-hidden />
    </a>
  );
}
