import type { Metadata } from "next";
import { getTranslations } from 'next-intl/server';
import About from '@/components/sections/About';

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'about' });
  
  return {
    title: t('title'),
    description: t('description1'),
  };
}

export default async function AboutPage({ params: { locale } }: { params: { locale: string } }) {
  return <About />;
}