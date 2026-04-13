import { CaseStudyCardSkeleton } from "@/components/public/case-studies/CaseStudyCardSkeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function CaseStudiesIndexLoading() {
  return (
    <div className="w-full" aria-busy="true">
      <section
        className="relative overflow-hidden bg-[#0a0f1e] px-4 py-16 text-white sm:px-6 lg:px-8"
        aria-hidden
      >
        <div className="mx-auto max-w-4xl space-y-4 text-center">
          <Skeleton variant="rect" className="mx-auto h-4 w-36 !bg-white/10" height={16} />
          <Skeleton variant="rect" className="mx-auto h-12 w-3/4 max-w-2xl !bg-white/10" height={48} />
          <div className="mx-auto flex max-w-xl flex-col gap-2">
            <Skeleton variant="rect" className="h-4 w-full !bg-white/10" height={16} />
            <Skeleton variant="rect" className="h-4 w-4/5 !bg-white/10" height={16} />
          </div>
        </div>
      </section>
      <div className="container-custom border-b border-[var(--color-border)] py-6 dark:border-white/10">
        <div className="flex flex-wrap gap-3">
          <Skeleton variant="rect" className="h-10 w-40 rounded-full" height={40} />
          <Skeleton variant="rect" className="h-10 flex-1 max-w-md rounded-full" height={40} />
        </div>
      </div>
      <div className="container-custom section-padding-y">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <CaseStudyCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
