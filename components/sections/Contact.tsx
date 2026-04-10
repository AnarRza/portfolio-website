"use client";

import { useLocale } from "next-intl";
import Link from "next/link";

export default function Contact() {
  const locale = useLocale();

  return (
    <section id="contact" className="py-20 px-4 bg-gradient-to-br from-primary/5 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="mx-auto max-w-3xl text-center">
        <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
          Əlaqə saxlayın
        </h2>
        <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">
          Layihəniz haqqında danışmaq istəyirsiniz? Sizinlə əlaqə saxlamaqdan məmnuniyyət duyaram.
        </p>
        <Link
          href={`/${locale}/contact`}
          className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-white font-semibold rounded-xl hover:bg-primary/90 transition-colors"
        >
          Əlaqə Səhifəsi →
        </Link>
      </div>
    </section>
  );
}
