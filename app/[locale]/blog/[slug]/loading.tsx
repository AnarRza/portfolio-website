import { Skeleton } from "@/components/ui/skeleton";

export default function BlogPostLoading() {
  return (
    <article className="container-custom section-padding-y" aria-busy="true">
      <div className="mx-auto max-w-3xl space-y-8">
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} variant="rect" className="h-4 w-20 rounded" height={16} />
          ))}
        </div>
        <div className="space-y-3">
          <Skeleton variant="rect" className="h-10 w-full max-w-2xl" height={40} />
          <Skeleton variant="rect" className="h-10 w-5/6 max-w-xl" height={40} />
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Skeleton variant="circle" className="h-12 w-12" />
          <div className="space-y-2">
            <Skeleton variant="rect" className="h-4 w-40" height={16} />
            <Skeleton variant="rect" className="h-3 w-56" height={12} />
          </div>
        </div>
        <Skeleton variant="rect" className="aspect-video w-full rounded-2xl" />
        <div className="space-y-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton
              key={i}
              variant="rect"
              className="h-4"
              height={16}
              width={`${68 + ((i * 7) % 28)}%`}
            />
          ))}
        </div>
      </div>
    </article>
  );
}
