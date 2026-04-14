import Testimonials, {
  type TestimonialsData,
} from "@/components/sections/Testimonials";
import { configService } from "@/lib/services/config.service";
import { testimonialService } from "@/lib/services/testimonial.service";

function isRecord(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

export async function TestimonialsAsync() {
  const meta = await configService.getConfigValue("testimonials.meta");
  const m = isRecord(meta) ? meta : {};
  const displayMode = m.displayMode === "grid" ? "grid" : "carousel";
  const testimonials = await testimonialService.getPublicLegacyItems(true);
  if (!testimonials.length) {
    return null;
  }

  const data: TestimonialsData = {
    title: m.title as TestimonialsData["title"],
    subtitle: m.subtitle as TestimonialsData["subtitle"],
    showRating: typeof m.showRating === "boolean" ? m.showRating : true,
    displayMode,
    testimonials: testimonials as TestimonialsData["testimonials"],
  };

  return <Testimonials initialData={data} />;
}
