import { TestimonialCardSkeleton } from "@/components/public/testimonials/TestimonialCardSkeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function TestimonialsPageLoading() {
  return (
    <div className="container-custom section-padding-y" aria-busy="true">
      <div className="mx-auto mb-12 max-w-2xl space-y-3 text-center">
        <Skeleton variant="rect" className="mx-auto h-4 w-32" height={16} />
        <Skeleton variant="rect" className="mx-auto h-10 w-3/4 max-w-lg" height={40} />
        <Skeleton variant="rect" className="mx-auto h-4 w-full max-w-md" height={16} />
      </div>
      <div className="mx-auto grid max-w-6xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <TestimonialCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
