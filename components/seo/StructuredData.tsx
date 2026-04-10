import { getSiteUrl } from '@/lib/seo/site-url';

type Props = { type: "Person" | "WebSite" };

export default function StructuredData({ type }: Props) {
  const site = getSiteUrl();
  const payload =
    type === "Person"
      ? { "@context": "https://schema.org", "@type": "Person", name: "Portfolio Owner", url: site }
      : { "@context": "https://schema.org", "@type": "WebSite", name: "Portfolio", url: site };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(payload) }}
    />
  );
}
