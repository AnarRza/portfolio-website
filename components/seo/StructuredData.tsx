type Props = { type: "Person" | "WebSite" };

export default function StructuredData({ type }: Props) {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3001";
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
