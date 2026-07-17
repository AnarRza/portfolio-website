'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useLocale } from 'next-intl';
import ContactCards from '@/components/ContactCards';
import ContactForm from '@/components/ContactForm';
import FAQ, { type FAQItemInput } from '@/components/sections/FAQ';
import MapLazy from '@/components/MapLazy';
import { FormSkeleton, Skeleton } from '@/components/ui/skeleton';

type L = { az: string; en: string; ru: string };

interface FaqData {
  items: FAQItemInput[];
  title?: Partial<L>;
  subtitle?: Partial<L>;
}

const TAGLINE = "Layihəniz üçün 24 saat ərzində geri dönüş";
const ADDRESS = "Bakı şəhəri, Nizami rayonu, Məhəmməd Hadi küçəsi, 123";
const CALENDLY_URL = "";

interface ContactConfig {
  hero: {
    title: { az: string; en: string; ru: string };
    subtitle: { az: string; en: string; ru: string };
    enabled: boolean;
  };
  appearance: {
    backgroundColor: string;
    textColor: string;
    accentColor: string;
  };
}

export default function ContactPage() {
  const locale = useLocale();
  const [contactConfig, setContactConfig] = useState<ContactConfig | null>(null);
  const [faqData, setFaqData] = useState<FaqData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchContactConfig();
    fetchFaqData();
  }, []);

  const fetchContactConfig = async () => {
    try {
      const res = await fetch('/api/contact-config');
      if (res.ok) {
        const data = await res.json();
        setContactConfig(data);
      }
    } catch (error) {
      console.error('Failed to fetch contact config:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFaqData = async () => {
    try {
      const res = await fetch('/api/faq');
      if (res.ok) {
        const data = await res.json();
        setFaqData(data);
      }
    } catch (error) {
      console.error('Failed to fetch FAQ data:', error);
    }
  };

  const scrollToForm = () => {
    document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const getLocalizedText = (textObj: { az: string; en: string; ru: string }) => {
    return textObj[locale as keyof typeof textObj] || textObj.az;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900" aria-busy="true">
        <main className="container-custom py-24 md:py-28">
          <div className="mx-auto max-w-3xl space-y-8">
            <div className="space-y-4 text-center">
              <Skeleton variant="rect" className="mx-auto h-12 w-3/4 max-w-xl" height={48} />
              <Skeleton variant="rect" className="mx-auto h-6 w-2/3 max-w-lg" height={24} />
              <div className="mx-auto flex flex-wrap justify-center gap-4 pt-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} variant="rect" className="h-12 w-24 rounded-lg" height={48} />
                ))}
              </div>
            </div>
            <FormSkeleton fields={5} showSubmit={false} />
          </div>
        </main>
      </div>
    );
  }

  return (
    <>
      <main className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-16 md:pt-20">

        <section className="section-padding bg-gradient-to-br from-primary/5 via-white to-secondary/5 dark:from-primary/10 dark:via-gray-900 dark:to-secondary/10">
          <div className="container-custom">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-center max-w-4xl mx-auto"
            >
              <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">
                Mənimlə əlaqə saxlayın
              </h1>
              <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 mb-8">
                {TAGLINE}
              </p>

              <div className="flex justify-center items-center gap-8 mb-12 opacity-60">
                <div className="w-24 h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
                <div className="w-24 h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
                <div className="w-24 h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
                <div className="w-24 h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
                <div className="w-24 h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={scrollToForm}
                  className="inline-flex items-center px-8 py-4 bg-primary text-white font-semibold rounded-xl hover:bg-primary/90 transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                  data-analytics="hero_cta_form"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Formu göndər
                </button>
                
                {CALENDLY_URL && (
                  <a
                    href={CALENDLY_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center px-8 py-4 bg-white dark:bg-gray-800 text-primary border-2 border-primary font-semibold rounded-xl hover:bg-primary hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                    data-analytics="hero_cta_calendly"
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    Görüş rezerv et
                  </a>
                )}
              </div>
            </motion.div>
          </div>
        </section>

        <section className="section-padding">
          <div className="container-custom">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="mb-16"
            >
              <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 dark:text-white mb-4">
                Sürətli əlaqə
              </h2>
              <p className="text-lg text-center text-gray-600 dark:text-gray-300 mb-12">
                Ən rahat üsulla bizə çatın
              </p>
              <ContactCards />
            </motion.div>
          </div>
        </section>

        <section id="contact-form" className="section-padding bg-white dark:bg-gray-800">
          <div className="container-custom">
            <div className="max-w-4xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
                className="text-center mb-12"
              >
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                  Layihə məsləhəti alın
                </h2>
                <p className="text-lg text-gray-600 dark:text-gray-300">
                  Layihəniz haqqında ətraflı məlumat verin, 24 saat ərzində sizinlə əlaqə saxlayacağam
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                viewport={{ once: true }}
                className="bg-gray-50 dark:bg-gray-900 rounded-3xl p-8 md:p-12"
              >
                <ContactForm />
              </motion.div>
            </div>
          </div>
        </section>

        <FAQ
          items={faqData?.items ?? []}
          title={faqData?.title}
          subtitle={faqData?.subtitle}
        />

        <section className="section-padding bg-gray-50 dark:bg-gray-800">
          <div className="container-custom">
            <div className="max-w-4xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
              >
                <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 dark:text-white mb-12">
                  Ofisimiz
                </h2>
                <MapLazy address={ADDRESS} />
              </motion.div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}