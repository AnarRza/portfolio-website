"use client";

export type SubscriberFilterState = {
  search: string;
  status: string;
  from: string;
  to: string;
};

export function SubscriberFilters({
  value,
  onChange,
  onApply,
}: {
  value: SubscriberFilterState;
  onChange: (v: SubscriberFilterState) => void;
  onApply: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800 md:flex-row md:flex-wrap md:items-end">
      <label className="flex min-w-[180px] flex-1 flex-col text-xs font-medium text-gray-600 dark:text-gray-300">
        Axtarış
        <input
          className="mt-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-white"
          value={value.search}
          onChange={(e) => onChange({ ...value, search: e.target.value })}
          placeholder="email@..."
        />
      </label>
      <label className="flex w-full flex-col text-xs font-medium text-gray-600 dark:text-gray-300 md:w-40">
        Status
        <select
          className="mt-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-white"
          value={value.status}
          onChange={(e) => onChange({ ...value, status: e.target.value })}
        >
          <option value="">Hamısı</option>
          <option value="PENDING">PENDING</option>
          <option value="ACTIVE">ACTIVE</option>
          <option value="UNSUBSCRIBED">UNSUBSCRIBED</option>
          <option value="BOUNCED">BOUNCED</option>
        </select>
      </label>
      <label className="flex w-full flex-col text-xs font-medium text-gray-600 dark:text-gray-300 md:w-40">
        Başlanğıc
        <input
          type="date"
          className="mt-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-white"
          value={value.from}
          onChange={(e) => onChange({ ...value, from: e.target.value })}
        />
      </label>
      <label className="flex w-full flex-col text-xs font-medium text-gray-600 dark:text-gray-300 md:w-40">
        Son
        <input
          type="date"
          className="mt-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-white"
          value={value.to}
          onChange={(e) => onChange({ ...value, to: e.target.value })}
        />
      </label>
      <button
        type="button"
        onClick={onApply}
        className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white"
      >
        Tətbiq et
      </button>
    </div>
  );
}
