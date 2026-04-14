/**
 * Formats an ISO timestamp as a relative time string (e.g. "2 saat əvvəl").
 */
export function formatRelativeTimeFromIso(
  iso: string,
  locale: string,
  nowMs: number = Date.now(),
): string {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) {
    return "—";
  }
  const diffSec = Math.round((t - nowMs) / 1000);
  const loc =
    locale === "az" ? "az" : locale === "ru" ? "ru" : "en";
  const rtf = new Intl.RelativeTimeFormat(loc, { numeric: "auto" });
  const abs = Math.abs(diffSec);
  if (abs < 45) {
    return rtf.format(0, "second");
  }
  if (abs < 3600) {
    return rtf.format(Math.round(diffSec / 60), "minute");
  }
  if (abs < 86400) {
    return rtf.format(Math.round(diffSec / 3600), "hour");
  }
  if (abs < 604800) {
    return rtf.format(Math.round(diffSec / 86400), "day");
  }
  if (abs < 2629800) {
    return rtf.format(Math.round(diffSec / 604800), "week");
  }
  if (abs < 31557600) {
    return rtf.format(Math.round(diffSec / 2629800), "month");
  }
  return rtf.format(Math.round(diffSec / 31557600), "year");
}
