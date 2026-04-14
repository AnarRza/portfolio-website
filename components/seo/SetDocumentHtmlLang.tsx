"use client";

import { useLayoutEffect } from "react";

/**
 * Root layout owns <html>; locale is known only here. Sync lang for a11y/SEO.
 */
export default function SetDocumentHtmlLang({ locale }: { locale: string }) {
  useLayoutEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return null;
}
