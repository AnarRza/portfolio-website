import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { ErrorLayout } from "@/components/errors/ErrorLayout";
import NotFound404 from "@/components/errors/NotFound404";
import { locales, type Locale } from "@/i18n";

export async function generateMetadata({
  params,
}: {
  params: { locale?: string };
}): Promise<Metadata> {
  const raw = params?.locale;
  const locale = raw && locales.includes(raw as Locale) ? raw : "az";
  const t = await getTranslations({ locale, namespace: "errors" });
  return {
    title: `404 — ${t("notFound.metaTitle")}`,
  };
}

export default async function LocaleNotFound({
  params,
}: {
  params: { locale?: string };
}) {
  const raw = params?.locale;
  const locale = raw && locales.includes(raw as Locale) ? raw : "az";
  setRequestLocale(locale);

  return (
    <ErrorLayout localeOverride={locale}>
      <NotFound404 />
    </ErrorLayout>
  );
}
