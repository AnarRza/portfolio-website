/**
 * @file page.tsx — /[locale]/testimonials/submit
 * @description Public testimonial submission page (moderated queue).
 *
 * WHY: Isolated URL for form analytics + clear UX separate from listing.
 * HOW: Renders `SubmitForm` client island.
 * ALTERNATIVES: Modal on listing page (rejected: spec asks dedicated route).
 *
 * @dependencies @/components/public/testimonials/SubmitForm
 * @sideEffects none in this server file
 */

import type { Metadata } from "next";

import { SubmitForm } from "@/components/public/testimonials/SubmitForm";

export const metadata: Metadata = {
  title: "Rəy göndər",
};

export default function TestimonialsSubmitPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-2 text-center text-2xl font-bold text-slate-900 dark:text-white">
        Rəyinizi paylaşın
      </h1>
      <p className="mb-8 text-center text-sm text-slate-600 dark:text-slate-400">
        Göndərdikdən sonra rəy moderasiyaya düşəcək. Email ünvanınız saytda
        göstərilmir.
      </p>
      <SubmitForm />
    </main>
  );
}
