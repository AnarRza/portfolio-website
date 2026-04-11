/**
 * @file StatusActions.tsx
 * @description One-click approve / reject controls for PENDING testimonial rows (no confirm).
 *
 * WHY: Spec asks fast moderation without extra dialogs for non-destructive approve/reject.
 * HOW: Parent wires `fetch` + toast; this component stays presentational.
 * ALTERNATIVES: Dropdown menu (rejected: slower for high-volume triage).
 *
 * @dependencies react
 * @sideEffects none
 */

"use client";

export function StatusActions({
  status,
  busy,
  onApprove,
  onReject,
}: {
  status: string;
  busy: boolean;
  onApprove: () => void;
  onReject: () => void;
}) {
  if (status !== "PENDING") return null;
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        disabled={busy}
        onClick={onApprove}
        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
      >
        ✓ Təsdiqlə
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={onReject}
        className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
      >
        ✗ Rədd et
      </button>
    </div>
  );
}
