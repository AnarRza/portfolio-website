/**
 * @file page.tsx — /[locale]/newsletter/confirmed
 * @description Post double opt-in confirmation thank-you surface with motion-safe animation.
 *
 * WHY: Human-readable outcome instead of raw JSON from the API redirect target.
 * HOW: Framer Motion entrance + link back to localized home.
 * ALTERNATIVES: Inline message on homepage (rejected: dedicated URL is shareable/bookmarkable).
 *
 * @dependencies next/link, framer-motion, next/navigation
 * @sideEffects none
 */

"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { FaCheck } from "react-icons/fa";

export default function NewsletterConfirmedPage() {
  const reduce = useReducedMotion();
  const params = useParams();
  const locale = typeof params?.locale === "string" ? params.locale : "az";
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6 px-4 py-16 text-center">
      <motion.div
        initial={reduce ? undefined : { scale: 0.5, opacity: 0 }}
        animate={reduce ? undefined : { scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 18 }}
        className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg"
      >
        <FaCheck className="h-12 w-12" aria-hidden />
      </motion.div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
        Abunəliyiniz təsdiqləndi!
      </h1>
      <p className="max-w-md text-sm text-gray-600 dark:text-gray-300">
        Tezliklə yeniliklər üçün poçt qutunuzu yoxlayın.
      </p>
      <Link
        href={`/${locale}`}
        className="rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-md hover:opacity-95"
      >
        Ana səhifəyə qayıt
      </Link>
    </div>
  );
}
