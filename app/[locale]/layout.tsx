import { Suspense } from "react";

import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import type { Metadata } from "next";
import {
  Instrument_Serif,
  JetBrains_Mono,
  Playfair_Display,
  Merriweather,
  Space_Grotesk,
  Poppins,
  Montserrat,
  Inter,
  DM_Sans,
  Manrope,
  Work_Sans,
  Nunito_Sans,
} from "next/font/google";
import { GeistSans } from "geist/font/sans";
import { locales } from '@/i18n';
import {
  HEADING_FONTS,
  BODY_FONTS,
  DEFAULT_FONTS,
  findFontOption,
  type FontSelection,
} from "@/lib/design/fonts";
import Header from "@/components/layout/Header";
import { configService } from "@/lib/services/config.service";
import { navFooterService } from "@/lib/services/nav-footer.service";
import ConditionalFooter from "@/components/layout/ConditionalFooter";
import { ThemeProvider } from '@/components/ThemeProvider';
import { ConfigProvider } from '@/components/ConfigProvider';
import ScrollProgress from '@/components/ScrollProgress';
import BackToTop from '@/components/BackToTop';
import PageLoader from '@/components/ui/PageLoader';
import RouteProgress from '@/components/ui/RouteProgress';
import ConditionalMarketingTools from '@/components/marketing/ConditionalMarketingTools';
import SiteJsonLd from "@/components/seo/SiteJsonLd";
import CookieBanner from "@/components/gdpr/CookieBanner";
import ConsentScripts from "@/components/gdpr/ConsentScripts";
import MobileMetaTags from '@/components/seo/MobileMetaTags';
import HreflangTags from '@/components/seo/HreflangTags';
import WebVitals from '@/components/seo/WebVitals';
import SetDocumentHtmlLang from "@/components/seo/SetDocumentHtmlLang";
import { absoluteUrl } from '@/lib/seo/site-url';
import {
  resolveCanonicalUrl,
  resolveOgImageUrl,
  robotsDirectivesToMetadata,
} from "@/lib/seo/metadata-utils";
import { seoService } from "@/lib/services/seo.service";
import AnalyticsTracker from "@/components/analytics/AnalyticsTracker";
import PreviewBridge from "@/components/preview/PreviewBridge";
import PreviewDraftBanner from "@/components/preview/PreviewDraftBanner";
import ErrorBoundary from '@/components/ErrorBoundary';
import ToastProvider from '@/components/ToastProvider';
import { ConsentProvider } from "@/lib/context/consent.context";
import { gdprService } from "@/lib/services/gdpr.service";
function generateBrandCss(
  colors: Record<string, string> | null,
  fonts: FontSelection | null,
): string {
  const colorEntries = colors ? Object.entries(colors) : [];
  const light = colorEntries
    .map(([key, value]) => `--color-${key.replace(/_/g, "-")}: ${value};`)
    .join("\n    ");

  const selection = fonts ?? DEFAULT_FONTS;
  const heading = findFontOption(HEADING_FONTS, selection.heading);
  const body = findFontOption(BODY_FONTS, selection.body);
  const fontVars = [
    `--font-heading: var(${heading.cssVar}), ${heading.fallback};`,
    `--font-body: var(${body.cssVar}), ${body.fallback};`,
  ].join("\n    ");

  if (!light && !fontVars) return "";

  return `
    :root {
      ${light}
      ${fontVars}
    }
  `;
}

// Instrument Serif is also the "instrument-serif" heading option; kept as its own
// const since --font-display feeds other legacy CSS beyond the heading/body swap.
const instrumentSerif = Instrument_Serif({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

// Admin-selectable heading/body fonts (app/[locale]/admin/settings "Şriftlər" tab).
// Every catalogue entry is preloaded here so switching the DB selection never
// requires a rebuild — see HEADING_FONTS/BODY_FONTS in lib/design/fonts.ts.
const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair-display",
  display: "swap",
});

const merriweather = Merriweather({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-merriweather",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const poppins = Poppins({
  weight: ["400", "600"],
  subsets: ["latin"],
  variable: "--font-poppins",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const workSans = Work_Sans({
  subsets: ["latin"],
  variable: "--font-work-sans",
  display: "swap",
});

const nunitoSans = Nunito_Sans({
  subsets: ["latin"],
  variable: "--font-nunito-sans",
  display: "swap",
});

const selectableFontVariables = [
  playfairDisplay.variable,
  merriweather.variable,
  spaceGrotesk.variable,
  poppins.variable,
  montserrat.variable,
  inter.variable,
  dmSans.variable,
  manrope.variable,
  workSans.variable,
  nunitoSans.variable,
].join(" ");

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const { locale } = params;
  const [seo, t] = await Promise.all([
    seoService.getSeoForPage("home", locale),
    getTranslations({ locale, namespace: "meta" }),
  ]);

  const defaultTitle = t("title");
  const defaultDescription = t("description");
  const title = seo.title.trim() ? seo.title : defaultTitle;
  const description = seo.description.trim()
    ? seo.description
    : defaultDescription;
  const ogFallback = "/og-image.jpg";
  const ogImageUrl = resolveOgImageUrl(seo.ogImage, ogFallback);

  return {
    title: {
      default: title,
      template: `%s | ${defaultTitle}`,
    },
    description,
    keywords: t("keywords"),
    openGraph: {
      type: "website",
      locale:
        locale === "az" ? "az_AZ" : locale === "ru" ? "ru_RU" : "en_US",
      url: absoluteUrl(`/${locale}`),
      siteName: "Portfolio",
      title,
      description,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
    robots: robotsDirectivesToMetadata(seo.robots),
    alternates: {
      canonical: resolveCanonicalUrl(seo.canonical, `/${locale}`),
      languages: {
        az: absoluteUrl("/az"),
        en: absoluteUrl("/en"),
        ru: absoluteUrl("/ru"),
      },
    },
  };
}

export default async function LocaleLayout({
  children,
  params: { locale }
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  
  if (!locales.includes(locale as (typeof locales)[number])) {
    notFound();
  }

  // Required with generateStaticParams so requestLocale / getMessages don't stall (next-intl)
  setRequestLocale(locale);

  const [messages, navbar, brandColors, brandFonts, gdprPublic] = await Promise.all([
    getMessages(),
    navFooterService.getNavbarForPublicAsync(locale),
    configService.getConfigValue("brand.colors"),
    configService.getConfigValue("brand.fonts"),
    gdprService.getGdprConfigForPublic(locale),
  ]);

  return (
    <>
      <SetDocumentHtmlLang locale={locale} />
      <MobileMetaTags />
      <HreflangTags locales={locales as unknown as string[]} />
      <SiteJsonLd locale={locale} />

      <link rel="manifest" href="/manifest.json" />

      <link rel="apple-touch-icon" href="/icons/icon.svg" />

      <meta
        name="theme-color"
        content={(brandColors as Record<string, string> | null)?.primary ?? "#0f172a"}
      />

      <style
        dangerouslySetInnerHTML={{
          __html: generateBrandCss(
            brandColors as Record<string, string> | null,
            brandFonts as FontSelection | null,
          ),
        }}
      />

      <script src="/register-sw.js" defer />

      <div
        className={`${GeistSans.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable} ${selectableFontVariables} font-sans antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          storageKey="portfolio-theme"
          disableTransitionOnChange={false}
        >
          <ErrorBoundary>
            <ConfigProvider>
              <ToastProvider>
                <NextIntlClientProvider messages={messages}>
                  <ConsentProvider initialPublicConfig={gdprPublic}>
                    <PageLoader />
                    <RouteProgress />
                    <AnalyticsTracker />
                    <ScrollProgress />
                    <BackToTop />
                    <ConditionalMarketingTools />
                    <WebVitals />
                    <div className="flex min-h-screen flex-col">
                      <Header navbar={navbar} />
                      <main className="flex-grow">{children}</main>
                      <ConditionalFooter />
                    </div>
                    <CookieBanner />
                    <ConsentScripts />
                    <Suspense fallback={null}>
                      <PreviewDraftBanner />
                      <PreviewBridge />
                    </Suspense>
                  </ConsentProvider>
                </NextIntlClientProvider>
              </ToastProvider>
            </ConfigProvider>
          </ErrorBoundary>
        </ThemeProvider>
      </div>
    </>
  );
}

