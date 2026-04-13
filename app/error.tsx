"use client";

import { useEffect } from "react";
import { NextIntlClientProvider } from "next-intl";
import { ThemeProvider } from "next-themes";

import { ErrorLayout } from "@/components/errors/ErrorLayout";
import ServerError500 from "@/components/errors/ServerError500";
import { defaultLocale } from "@/i18n";
import defaultMessages from "@/messages/az.json";

export default function RootErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      storageKey="portfolio-theme"
      disableTransitionOnChange={false}
    >
      <NextIntlClientProvider locale={defaultLocale} messages={defaultMessages}>
        <ErrorLayout localeOverride={defaultLocale}>
          <ServerError500 error={error} reset={reset} />
        </ErrorLayout>
      </NextIntlClientProvider>
    </ThemeProvider>
  );
}
