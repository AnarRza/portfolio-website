/**
 * @file page.tsx — /[locale]/newsletter/unsubscribed
 * @description Post-unsubscribe acknowledgement with soft illustration and re-subscribe path.
 *
 * WHY: Confirms the unsubscribe action landed; reduces support anxiety.
 * HOW: Motion-safe icon + CTA back to home (where subscribe forms live).
 * ALTERNATIVES: Hard redirect only (rejected: poor UX).
 *
 * @dependencies next/link, framer-motion
 * @sideEffects none
 */

"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { FaFrown } from "react-icons/fa";

export default function NewsletterUnsubscribedPage() {
  const reduce = useReducedMotion();
  const params = useParams();
  const locale = typeof params?.locale === "string" ? params.locale : "az";
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6 px-4 py-16 text-center">
      <motion.div
        initial={reduce ? undefined : { y: 8, opacity: 0 }}
        animate={reduce ? undefined : { y: 0, opacity: 1 }}
        className="flex h-24 w-24 items-center justify-center rounded-full bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-200"
      >
        <FaFrown className="h-12 w-12" aria-hidden />
      </motion.div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Abunəlikdən çıxdınız</h1>
      <p className="max-w-md text-sm text-gray-600 dark:text-gray-300">
        İstəsəniz, istənilən vaxt yenidən abunə ola bilərsiniz.
      </p>
      <Link
        href={`/${locale}`}
        className="text-sm font-semibold text-primary underline"
      >
        Yenidən abunə ol
      </Link>
    </div>
  );
}
