import { CardSkeleton, Skeleton } from "@/components/ui/skeleton";

export default function CaseStudyDetailLoading() {
  return (
    <div className="w-full" aria-busy="true">
      <Skeleton variant="rect" className="w-full rounded-none" height={320} />
      <div className="container-custom section-padding-y">
        <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
          <div className="min-w-0 space-y-6">
            <Skeleton variant="rect" className="h-10 w-4/5 max-w-xl" height={40} />
            <div className="space-y-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton
                  key={i}
                  variant="rect"
                  className="h-4"
                  height={16}
                  width={`${72 + ((i * 5) % 24)}%`}
                />
              ))}
            </div>
          </div>
          <aside className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <CardSkeleton key={i} className="min-h-[140px]" />
            ))}
          </aside>
        </div>
      </div>
    </div>
  );
}
