import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import { ThemeProvider } from "next-themes";

import { ErrorLayout } from "@/components/errors/ErrorLayout";
import NotFound404 from "@/components/errors/NotFound404";
import { defaultLocale } from "@/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations({ locale: defaultLocale, namespace: "errors" });
  return {
    title: `404 — ${t("notFound.metaTitle")}`,
  };
}

export default async function GlobalNotFound() {
  const messages = (await import(`@/messages/${defaultLocale}.json`)).default;

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      storageKey="portfolio-theme"
      disableTransitionOnChange={false}
    >
      <NextIntlClientProvider locale={defaultLocale} messages={messages}>
        <ErrorLayout localeOverride={defaultLocale}>
          <NotFound404 />
        </ErrorLayout>
      </NextIntlClientProvider>
    </ThemeProvider>
  );
}
