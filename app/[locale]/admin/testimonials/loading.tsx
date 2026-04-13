import { StatCardSkeleton, TableSkeleton } from "@/components/ui/skeleton";

export default function AdminTestimonialsLoading() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6" aria-busy="true">
      <StatCardSkeleton cards={4} />
      <TableSkeleton rows={6} cols={6} />
    </div>
  );
}
