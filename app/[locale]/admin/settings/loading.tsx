import { FormSkeleton } from "@/components/ui/skeleton";

export default function AdminSettingsLoading() {
  return (
    <div className="mx-auto max-w-3xl p-6" aria-busy="true">
      <FormSkeleton fields={8} />
    </div>
  );
}
