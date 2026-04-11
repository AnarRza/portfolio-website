"use client";

import { usePathname } from "next/navigation";

import Footer from "@/components/layout/Footer";

const HIDE_ON = ["/admin"];

export default function ConditionalFooter() {
  const pathname = usePathname();
  const hidden = HIDE_ON.some((p) => pathname?.includes(p));

  if (hidden) return null;

  return <Footer />;
}
