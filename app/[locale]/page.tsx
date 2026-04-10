import Hero from "@/components/sections/Hero";
import SelectedWorks from "@/components/sections/SelectedWorks";
import Skills from "@/components/sections/Skills";
import FAQ from "@/components/sections/FAQ";
import About from "@/components/sections/About";
import Projects from "@/components/sections/Projects";
import Testimonials from "@/components/sections/Testimonials";
import Timeline from "@/components/sections/Timeline";
import SocialFeed from "@/components/sections/SocialFeed";
import Contact from "@/components/sections/Contact";
import { setRequestLocale } from "next-intl/server";

export default function Home({ params }: { params: { locale: string } }) {
  setRequestLocale(params.locale);
  return (
    <div className="w-full">
      <Hero />
      <SelectedWorks />
      <Skills />
      <FAQ />
      <About />
      <Projects />
      <Testimonials />
      <Timeline />
      <SocialFeed />
      <Contact />
    </div>
  );
}

