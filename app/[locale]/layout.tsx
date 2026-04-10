import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Instrument_Serif, JetBrains_Mono } from "next/font/google";
import { GeistSans } from "geist/font/sans";
import { locales } from '@/i18n';
import Header from "@/components/layout/Header";
import { configService } from "@/lib/services/config.service";
import ConditionalFooter from "@/components/layout/ConditionalFooter";
import { ThemeProvider } from '@/components/ThemeProvider';
import { ConfigProvider } from '@/components/ConfigProvider';
import ScrollProgress from '@/components/ScrollProgress';
import BackToTop from '@/components/BackToTop';
import LoadingScreen from '@/components/LoadingScreen';
import ConditionalMarketingTools from '@/components/marketing/ConditionalMarketingTools';
import StructuredData from '@/components/seo/StructuredData';
import GoogleAnalytics from '@/components/marketing/GoogleAnalytics';
import YandexMetrica from '@/components/seo/YandexMetrica';
import MobileMetaTags from '@/components/seo/MobileMetaTags';
import HreflangTags from '@/components/seo/HreflangTags';
import WebVitals from '@/components/seo/WebVitals';
import { getSiteUrl } from '@/lib/seo/site-url';
import ErrorBoundary from '@/components/ErrorBoundary';
import ToastProvider from '@/components/ToastProvider';
import "../globals.css";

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

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: { locale: string } }) {
  const t = await getTranslations({ locale: params.locale, namespace: 'meta' });

  return {
    title: {
      default: t('title'),
      template: `%s | ${t('title')}`
    },
    description: t('description'),
    keywords: t('keywords'),
    openGraph: {
      type: "website",
      locale: params.locale === 'az' ? 'az_AZ' : params.locale === 'ru' ? 'ru_RU' : 'en_US',
      url: getSiteUrl(),
      siteName: "Portfolio",
      title: t('title'),
      description: t('description'),
      images: [
        {
          url: "/og-image.jpg",
          width: 1200,
          height: 630,
          alt: "Portfolio Preview",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: t('title'),
      description: t('description'),
      images: ["/og-image.jpg"],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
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

  const messages = await getMessages();
  const navbarDocument = await configService.getNavbarDocumentJson();

  return (
    <html
      lang={locale}
      className={`${GeistSans.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <MobileMetaTags />
        <HreflangTags locales={locales as unknown as string[]} />
        <StructuredData type="Person" />
        <StructuredData type="WebSite" />
        <GoogleAnalytics measurementId="G-XXXXXXXXXX" />
        <YandexMetrica counterId="XXXXXXXX" />

        <link rel="manifest" href="/manifest.json" />

        <link rel="apple-touch-icon" href="/icons/icon.svg" />

        <meta name="theme-color" content="#0f172a" />

        <script src="/register-sw.js" defer />
      </head>
      <body className="font-sans antialiased">
        <ThemeProvider 
          attribute="class" 
          defaultTheme="light"
          enableSystem={false}
          storageKey="portfolio-theme"
        >
          <ErrorBoundary>
            <ConfigProvider>
              <ToastProvider>
                <NextIntlClientProvider messages={messages}>
                  <LoadingScreen />
                  <ScrollProgress />
                  <BackToTop />
                  <ConditionalMarketingTools />
                  <WebVitals />
                  <div className="flex flex-col min-h-screen">
                    <Header navbarDocument={navbarDocument} />
                    <main className="flex-grow">
                      {children}
                    </main>
                    <ConditionalFooter />
                  </div>
                </NextIntlClientProvider>
              </ToastProvider>
            </ConfigProvider>
          </ErrorBoundary>
        </ThemeProvider>
      </body>
    </html>
  );
}

