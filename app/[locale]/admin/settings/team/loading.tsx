import { StatCardSkeleton, TableSkeleton } from "@/components/ui/skeleton";

export default function AdminTeamSettingsLoading() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6" aria-busy="true">
      <StatCardSkeleton cards={3} />
      <TableSkeleton rows={5} cols={5} />
    </div>
  );
}
