import { getSiteUrl } from '@/lib/seo/site-url';

type Props = { locales: string[] };

export default function HreflangTags({ locales }: Props) {
  const base = getSiteUrl();
  return (
    <>
      {locales.map((locale) => (
        <link key={locale} rel="alternate" hrefLang={locale} href={`${base}/${locale}`} />
      ))}
      <link rel="alternate" hrefLang="x-default" href={`${base}/az`} />
    </>
  );
}
