/**
 * Compact relative time strings for admin UI (Azerbaijani).
 */
export function formatRelativeTimeAz(iso: string, nowMs: number = Date.now()): string {
  const t = new Date(iso).getTime();
  if (!Number.isFinite(t)) return "";
  const diffSec = Math.max(0, Math.floor((nowMs - t) / 1000));
  if (diffSec < 60) return "indicə";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} dəq əvvəl`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} saat əvvəl`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay === 1) return "dünən";
  if (diffDay < 7) return `${diffDay} gün əvvəl`;
  const diffWk = Math.floor(diffDay / 7);
  if (diffWk < 5) return `${diffWk} həftə əvvəl`;
  const diffMo = Math.floor(diffDay / 30);
  if (diffMo < 12) return `${diffMo} ay əvvəl`;
  return `${Math.floor(diffDay / 365)} il əvvəl`;
}
