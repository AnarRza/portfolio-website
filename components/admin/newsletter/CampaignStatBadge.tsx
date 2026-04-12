"use client";

export function CampaignStatBadge({
  sent,
  openCount,
  clickCount,
}: {
  sent: number;
  openCount: number;
  clickCount: number;
}) {
  const openPct = sent > 0 ? Math.round((openCount / sent) * 1000) / 10 : 0;
  const clickPct = sent > 0 ? Math.round((clickCount / sent) * 1000) / 10 : 0;
  return (
    <div className="flex flex-wrap gap-2 text-xs text-gray-600 dark:text-gray-300">
      <span className="rounded-full bg-gray-100 px-2 py-0.5 dark:bg-gray-800">
        Açılış {openPct}%
      </span>
      <span className="rounded-full bg-gray-100 px-2 py-0.5 dark:bg-gray-800">
        Klik {clickPct}%
      </span>
    </div>
  );
}
