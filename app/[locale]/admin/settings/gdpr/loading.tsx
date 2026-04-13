import { FormSkeleton, Skeleton } from "@/components/ui/skeleton";

export default function AdminGdprSettingsLoading() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6" aria-busy="true">
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} variant="rect" className="h-9 w-24 rounded-lg" height={36} />
        ))}
      </div>
      <FormSkeleton fields={6} />
    </div>
  );
}
