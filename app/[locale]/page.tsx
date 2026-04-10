import Hero, { type HeroData } from "@/components/sections/Hero";
import SelectedWorks from "@/components/sections/SelectedWorks";
import Skills from "@/components/sections/Skills";
import FAQ from "@/components/sections/FAQ";
import About from "@/components/sections/About";
import Testimonials from "@/components/sections/Testimonials";
import Timeline from "@/components/sections/Timeline";
import SocialFeed from "@/components/sections/SocialFeed";
import Contact from "@/components/sections/Contact";
import SocialProofBar from "@/components/sections/SocialProofBar";
import CaseStudies from "@/components/sections/CaseStudies";
import MetricsCounter from "@/components/sections/MetricsCounter";
import Process from "@/components/sections/Process";
import Pricing from "@/components/sections/Pricing";
import BlogPreview from "@/components/sections/BlogPreview";
import { configService } from "@/lib/services/config.service";
import { setRequestLocale } from "next-intl/server";

export default async function Home({ params }: { params: { locale: string } }) {
  setRequestLocale(params.locale);
  const heroRaw = await configService.getHeroDocumentJson();
  const initialHero: HeroData | null =
    Object.keys(heroRaw).length > 0 ? (heroRaw as HeroData) : null;

  return (
    <div className="w-full">
      <Hero initialData={initialHero} />
      <SocialProofBar />
      <CaseStudies />
      <MetricsCounter />
      <SelectedWorks />
      <Skills />
      <Process />
      <Pricing />
      <Testimonials />
      <BlogPreview locale={params.locale} />
      <FAQ />
      <About />
      <Timeline />
      <SocialFeed />
      <Contact />
    </div>
  );
}

