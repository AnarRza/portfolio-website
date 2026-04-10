"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode } from "react";

const navItems = [
  { href: "/az/admin/dashboard", label: "Dashboard" },
  { href: "/az/admin/hero", label: "Hero" },
  { href: "/az/admin/about", label: "Haqqımda" },
  { href: "/az/admin/skills", label: "Bacarıqlar" },
  { href: "/az/admin/projects", label: "Layihələr" },
  { href: "/az/admin/selected-works", label: "Seçilmiş İşlər" },
  { href: "/az/admin/testimonials", label: "Rəylər" },
  { href: "/az/admin/faq", label: "FAQ" },
  { href: "/az/admin/blog", label: "Blog" },
  { href: "/az/admin/contact-config", label: "Əlaqə Ayarları" },
  { href: "/az/admin/footer-config", label: "Footer" },
  { href: "/az/admin/seo", label: "SEO" },
  { href: "/az/admin/marketing", label: "Marketing" },
  { href: "/az/admin/settings", label: "Ayarlar" },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen bg-gray-100 dark:bg-gray-900">
      <aside className="w-64 shrink-0 bg-white dark:bg-gray-800 shadow-sm">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <Link href="/az/admin/dashboard" className="text-lg font-bold text-primary">
            Admin Panel
          </Link>
        </div>
        <nav className="p-2">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`block px-3 py-2 rounded-lg text-sm mb-1 transition-colors ${
                pathname === item.href
                  ? "bg-primary text-white"
                  : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/az/admin/login"
            className="block px-3 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors mt-4"
          >
            Çıxış
          </Link>
        </nav>
      </aside>
      <main className="flex-1 p-6 overflow-auto">{children}</main>
    </div>
  );
}
