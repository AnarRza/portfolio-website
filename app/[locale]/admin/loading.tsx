import { StatCardSkeleton, TableSkeleton } from "@/components/ui/skeleton";

export default function AdminLoading() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 p-6" aria-busy="true">
      <StatCardSkeleton cards={4} />
      <TableSkeleton rows={5} cols={4} />
    </div>
  );
}
