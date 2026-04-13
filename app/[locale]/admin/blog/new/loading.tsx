import { FormSkeleton, Skeleton } from "@/components/ui/skeleton";

export default function AdminBlogNewLoading() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6" aria-busy="true">
      <FormSkeleton fields={6} />
      <Skeleton variant="rect" className="w-full rounded-xl" height={384} />
    </div>
  );
}
