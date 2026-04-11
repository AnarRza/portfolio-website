// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: 0-100 range slider for skill percentages in admin
// ⚡ WHY THIS APPROACH: Native range input with numeric display
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

"use client";

type Props = {
  label?: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
};

export default function PercentageSlider({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
}: Props) {
  return (
    <div className="flex items-center gap-3">
      {label ? (
        <span className="min-w-0 flex-1 text-sm text-gray-700 dark:text-gray-200">
          {label}
        </span>
      ) : null}
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-2 w-32 cursor-pointer appearance-none rounded-full bg-gray-200 accent-primary dark:bg-gray-600"
      />
      <span className="w-10 text-right text-sm font-semibold text-gray-900 dark:text-white">
        {value}%
      </span>
    </div>
  );
}
