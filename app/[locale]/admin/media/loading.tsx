import { CardSkeleton, StatCardSkeleton } from "@/components/ui/skeleton";

export default function AdminMediaLoading() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 p-6" aria-busy="true">
      <StatCardSkeleton cards={3} />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {Array.from({ length: 12 }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
