/**
 * @file page.tsx — /[locale]/privacy-policy
 * @description Public privacy policy page sourced from `GdprConfig` TipTap HTML (localized).
 *
 * WHY: Privacy copy must be CMS-editable and localized like cookie policy.
 * HOW: Server-read `gdprService.getGdprConfig` → localized HTML + JSON-LD `WebPage`.
 * ALTERNATIVES: External hosted policy (rejected: same-site SEO + admin UX).
 *
 * @dependencies next, next-intl/server, @/lib/services/gdpr.service, @/lib/seo/site-url
 * @sideEffects none (read-only)
 */

import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import type { Locale } from "@/i18n";
import { locales } from "@/i18n";
import { absoluteUrl } from "@/lib/seo/site-url";
import { gdprService } from "@/lib/services/gdpr.service";
import { sanitizeHtml } from "@/lib/utils/sanitize-html";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

function pickLocale(
  locale: string,
  az: string | null | undefined,
  en: string | null | undefined,
  ru: string | null | undefined,
): string {
  const l = (locales as readonly string[]).includes(locale) ? (locale as Locale) : "az";
  if (l === "en") return (en ?? az ?? "").trim() || (az ?? "");
  if (l === "ru") return (ru ?? az ?? "").trim() || (az ?? "");
  return (az ?? "").trim();
}

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const t = await getTranslations({ locale: params.locale, namespace: "legal" });
  return {
    title: t("privacyPolicyTitle"),
    alternates: {
      canonical: absoluteUrl(`/${params.locale}/privacy-policy`),
    },
  };
}

export default async function PrivacyPolicyPage({
  params,
}: {
  params: { locale: string };
}) {
  const locale = params.locale;
  const t = await getTranslations({ locale, namespace: "legal" });
  const row = await gdprService.getGdprConfig();
  const html = pickLocale(locale, row.privacyPolicyAz, row.privacyPolicyEn, row.privacyPolicyRu);
  const safeHtml = html.trim().length ? html : `<p>${t("emptyPolicy")}</p>`;
  const updated = row.updatedAt.toISOString();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: t("privacyPolicyTitle"),
    url: absoluteUrl(`/${locale}/privacy-policy`),
    inLanguage: locale,
    dateModified: updated,
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <nav className="mb-6 text-sm text-slate-600 dark:text-slate-400" aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href={`/${locale}`} className="hover:underline">
              {t("breadcrumbHome")}
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li className="font-medium text-slate-900 dark:text-white">{t("privacyPolicyTitle")}</li>
        </ol>
      </nav>

      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white md:text-4xl">
        {t("privacyPolicyTitle")}
      </h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
        {t("lastUpdated")}: {new Date(updated).toLocaleDateString(locale)}
      </p>

      <div
        className="prose prose-slate mt-8 max-w-none dark:prose-invert prose-headings:scroll-mt-24"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: sanitizeHtml(safeHtml) }}
      />
    </div>
  );
}
