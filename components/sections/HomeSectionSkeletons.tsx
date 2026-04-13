import { CaseStudyCardSkeleton } from "@/components/public/case-studies/CaseStudyCardSkeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { TestimonialCardSkeleton } from "@/components/public/testimonials/TestimonialCardSkeleton";

export function FeaturedCaseStudiesSuspenseFallback() {
  return (
    <section
      className="section-padding-x section-padding-y bg-white dark:bg-zinc-950"
      aria-busy="true"
      aria-label="Loading"
    >
      <div className="mx-auto max-w-6xl">
        <header className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-3">
            <Skeleton variant="rect" className="h-4 w-32" height={16} />
            <Skeleton variant="rect" className="h-10 max-w-md" height={40} />
            <Skeleton variant="text" lines={2} className="max-w-2xl" />
          </div>
          <Skeleton variant="rect" className="h-10 w-32 shrink-0 rounded-xl" height={40} />
        </header>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <CaseStudyCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function TestimonialsSuspenseFallback() {
  return (
    <section
      className="section-padding-x relative isolate overflow-hidden py-16 md:py-24"
      style={{
        background: "linear-gradient(135deg, #0A0F1E 0%, #0F1729 100%)",
      }}
      aria-busy="true"
      aria-label="Loading"
    >
      <div className="relative z-[1] mx-auto max-w-6xl space-y-8">
        <div className="mx-auto max-w-2xl space-y-3 text-center">
          <Skeleton
            variant="rect"
            className="mx-auto h-4 w-40 !bg-white/10"
            height={16}
          />
          <Skeleton
            variant="rect"
            className="mx-auto h-10 w-3/4 max-w-lg !bg-white/10"
            height={40}
          />
          <div className="mx-auto flex max-w-xl flex-col gap-2">
            <Skeleton variant="rect" className="h-4 w-full !bg-white/10" height={16} />
            <Skeleton variant="rect" className="h-4 w-4/5 !bg-white/10" height={16} />
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <TestimonialCardSkeleton key={i} className="border-white/10 bg-white/[0.06]" />
          ))}
        </div>
      </div>
    </section>
  );
}
