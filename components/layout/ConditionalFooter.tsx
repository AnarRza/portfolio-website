"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";

const HIDE_ON = ["/admin"];

export default function ConditionalFooter() {
  const pathname = usePathname();
  const hidden = HIDE_ON.some((p) => pathname?.includes(p));

  if (hidden) return null;

  return (
    <footer className="border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 py-8">
      <div className="mx-auto max-w-6xl px-4 text-center text-sm text-gray-500 dark:text-gray-400">
        <p>© {new Date().getFullYear()} Portfolio. Bütün hüquqlar qorunur.</p>
        <div className="mt-2 flex justify-center gap-4">
          <Link href="/az" className="hover:text-primary transition-colors">Ana Səhifə</Link>
          <Link href="/az/blog" className="hover:text-primary transition-colors">Blog</Link>
          <Link href="/az/contact" className="hover:text-primary transition-colors">Əlaqə</Link>
        </div>
      </div>
    </footer>
  );
}
