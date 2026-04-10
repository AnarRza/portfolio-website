"use client";

import React from "react";
import Link from "next/link";
import { useLocale } from "next-intl";

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

export default function Header() {
  const locale = useLocale();
  const prefix = `/${locale}`;
  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/90 backdrop-blur dark:border-gray-700 dark:bg-gray-900/90">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <Link href={prefix} className="text-lg font-semibold text-primary">
          Portfolio
        </Link>
        <nav className="flex flex-wrap items-center gap-4 text-sm font-medium">
          {links.map((l) => (
            <Link
              key={l.href}
              href={`${prefix}${l.href}`}
              className="text-gray-700 transition-colors hover:text-primary dark:text-gray-200"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
