"use client";

type Props = {
  from: Date;
  to: Date;
  onChange: (from: Date, to: Date) => void;
};

function startUtc(d: Date): Date {
  const x = new Date(d);
  x.setUTCHours(0, 0, 0, 0);
  return x;
}

export function AnalyticsDatePicker({ from, to, onChange }: Props) {
  const preset = (days: number) => {
    const t = new Date();
    const f = new Date();
    f.setUTCDate(f.getUTCDate() - days);
    onChange(startUtc(f), t);
  };

  return (
    <div className="flex flex-wrap items-end gap-3 rounded-lg bg-white dark:bg-gray-800 p-4 shadow">
      <div>
        <label className="block text-xs text-gray-500 mb-1">Başlanğıc (UTC)</label>
        <input
          type="datetime-local"
          className="rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-2 py-1 text-sm"
          value={from.toISOString().slice(0, 16)}
          onChange={(e) => onChange(new Date(e.target.value), to)}
        />
      </div>
      <div>
        <label className="block text-xs text-gray-500 mb-1">Son (UTC)</label>
        <input
          type="datetime-local"
          className="rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-2 py-1 text-sm"
          value={to.toISOString().slice(0, 16)}
          onChange={(e) => onChange(from, new Date(e.target.value))}
        />
      </div>
      <div className="flex gap-2">
        <button type="button" className="rounded bg-gray-100 dark:bg-gray-700 px-3 py-1 text-sm" onClick={() => preset(7)}>
          7 gün
        </button>
        <button type="button" className="rounded bg-gray-100 dark:bg-gray-700 px-3 py-1 text-sm" onClick={() => preset(30)}>
          30 gün
        </button>
        <button type="button" className="rounded bg-gray-100 dark:bg-gray-700 px-3 py-1 text-sm" onClick={() => preset(90)}>
          90 gün
        </button>
      </div>
    </div>
  );
}
