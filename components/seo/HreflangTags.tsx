type Props = { locales: string[] };

export default function HreflangTags({ locales }: Props) {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  if (!base) return null;
  return (
    <>
      {locales.map((locale) => (
        <link key={locale} rel="alternate" hrefLang={locale} href={`${base}/${locale}`} />
      ))}
      <link rel="alternate" hrefLang="x-default" href={`${base}/az`} />
    </>
  );
}
