/**
 * @file SlugInput.tsx
 * @description Admin slug field with optional auto-generation from English title.
 *
 * WHY: Keeps uniqueness checks server-side while allowing manual overrides.
 * HOW: Debounced POST `/api/admin/case-studies/slug` when auto mode and title change.
 * ALTERNATIVES: Client-only slugify (rejected: collisions).
 *
 * @dependencies react, @/components/ui/button
 * @sideEffects network calls to admin slug API
 */

"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";

type Props = {
  value: string;
  onChange: (slug: string) => void;
  titleForAuto: string;
  excludeCaseStudyId?: string;
  disabled?: boolean;
};

export function SlugInput({
  value,
  onChange,
  titleForAuto,
  excludeCaseStudyId,
  disabled,
}: Props) {
  const [manual, setManual] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchSlug = useCallback(async () => {
    const t = titleForAuto.trim();
    if (!t) return;
    const res = await fetch("/api/admin/case-studies/slug", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: t,
        ...(excludeCaseStudyId ? { excludeCaseStudyId } : {}),
      }),
    });
    const j = (await res.json()) as { slug?: string; error?: string };
    if (res.ok && j.slug) onChange(j.slug);
  }, [excludeCaseStudyId, onChange, titleForAuto]);

  useEffect(() => {
    if (manual || disabled) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      void fetchSlug();
    }, 400);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [disabled, fetchSlug, manual, titleForAuto]);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
          Slug (URL)
        </label>
        <label className="flex items-center gap-2 text-xs text-gray-500">
          <input
            type="checkbox"
            checked={manual}
            onChange={(e) => setManual(e.target.checked)}
            disabled={disabled}
          />
          Manual
        </label>
      </div>
      <div className="flex gap-2">
        <input
          className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800"
          value={value}
          onChange={(e) => {
            setManual(true);
            onChange(e.target.value);
          }}
          disabled={disabled}
          spellCheck={false}
        />
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={disabled || !titleForAuto.trim()}
          onClick={() => {
            setManual(false);
            void fetchSlug();
          }}
        >
          Yenilə
        </Button>
      </div>
    </div>
  );
}
