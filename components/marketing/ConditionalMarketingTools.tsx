import dynamic from "next/dynamic";

import { getNewsletterPopupResolved } from "@/lib/marketing/site-config-marketing";

const NewsletterPopup = dynamic(() => import("./NewsletterPopup"), {
  ssr: false,
});

export default async function ConditionalMarketingTools() {
  const config = await getNewsletterPopupResolved();
  return <NewsletterPopup config={config} />;
}
