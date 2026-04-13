import { FormSkeleton, Skeleton } from "@/components/ui/skeleton";

export default function AdminNavigationSettingsLoading() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6" aria-busy="true">
      <div className="flex gap-2 border-b border-[var(--color-border)] pb-4 dark:border-white/10">
        <Skeleton variant="rect" className="h-10 w-32 rounded-lg" height={40} />
        <Skeleton variant="rect" className="h-10 w-32 rounded-lg" height={40} />
      </div>
      <div className="grid gap-8 lg:grid-cols-2">
        <FormSkeleton fields={6} />
        <Skeleton variant="rect" className="min-h-[420px] w-full rounded-xl" />
      </div>
    </div>
  );
}
