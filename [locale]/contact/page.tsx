'use client';

import { useEffect, useState } from 'react';
import Script from 'next/script';
import { motion } from 'framer-motion';
import { useLocale } from 'next-intl';
import ContactCards from '@/components/ContactCards';
import ContactForm from '@/components/ContactForm';
import FAQ from '@/components/FAQ';
import MapLazy from '@/components/MapLazy';
import { contactFAQs } from '@/lib/validation';

const FULL_NAME = "Your Full Name"; 
const JOB_TITLE = "Marketing Manager"; 
const TAGLINE = "Layihəniz üçün 24 saat ərzində geri dönüş";
const CITY_COUNTRY = "Bakı, Azərbaycan";
const SITE_URL = "https://example.com"
const ADDRESS = "Bakı şəhəri, Nizami rayonu, Məhəmməd Hadi küçəsi, 123"; 
const EMAIL = "info@example.com"; 
const PHONE = "+994501234567"; 
const WHATSAPP_NUMBER = "994501234567"; 
const LINKEDIN_URL = "https://example.com"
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

const structuredData = {
  "@context": "https://example.com",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: FULL_NAME,
      jobTitle: JOB_TITLE,
      description: TAGLINE,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Bakı",
        addressCountry: "AZ",
        streetAddress: ADDRESS
      },
      email: EMAIL,
      telephone: PHONE,
      url: SITE_URL,
      sameAs: [
        LINKEDIN_URL,
        `${SITE_URL}`
      ]
    },
    {
      "@type": "ContactPage",
      "@id": `${SITE_URL}/contact/#contactpage`,
      url: `${SITE_URL}/contact`,
      name: "Əlaqə Səhifəsi",
      description: "Professional marketing xidmətləri üçün bizimlə əlaqə saxlayın",
      mainEntity: {
        "@type": "ContactPoint",
        telephone: PHONE,
        email: EMAIL,
        contactType: "customer service",
        availableLanguage: ["az", "en", "ru"],
        areaServed: "AZ",
        hoursAvailable: {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
          opens: "09:00",
          closes: "18:00",
          timeZone: "Asia/Baku"
        }
      }
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/contact/#faq`,
      mainEntity: contactFAQs.map((faq, index) => ({
        "@type": "Question",
        "@id": `${SITE_URL}/contact/#question-${index + 1}`,
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer
        }
      }))
    }
  ]
};

export default function ContactPage() {
  const locale = useLocale();
  const [contactConfig, setContactConfig] = useState<ContactConfig | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchContactConfig();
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

  const scrollToForm = () => {
    document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const getLocalizedText = (textObj: { az: string; en: string; ru: string }) => {
    return textObj[locale as keyof typeof textObj] || textObj.az;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300">Yüklənir...</p>
        </div>
      </div>
    );
  }

  return (
    <>

      <Script
        id="structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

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

        <section className="section-padding">
          <div className="container-custom">
            <div className="max-w-4xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
              >
                <FAQ />
              </motion.div>
            </div>
          </div>
        </section>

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