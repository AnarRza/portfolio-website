

"use client";

import { type ReactNode, useCallback } from "react";

type Props<T> = {
  items: T[];
  onChange: (items: T[]) => void;
  renderItem: (item: T, index: number) => ReactNode;
  createItem: () => T;
  keyExtractor: (item: T, index: number) => string;
  addLabel?: string;
  /** When true, hides the dashed “add” row (e.g. max items reached). */
  disableAdd?: boolean;
  /** When true, hides the built-in “✕” remove button (e.g. caller owns delete + confirmation via its own API call). */
  hideRemove?: boolean;
};

export default function SortableList<T>({
  items: rawItems,
  onChange,
  renderItem,
  createItem,
  keyExtractor,
  addLabel = "Əlavə et",
  disableAdd = false,
  hideRemove = false,
}: Props<T>) {
  const items: T[] = Array.isArray(rawItems) ? rawItems : [];

  const moveUp = useCallback(
    (i: number) => {
      if (i <= 0) return;
      const next = [...items];
      [next[i - 1], next[i]] = [next[i], next[i - 1]];
      onChange(next);
    },
    [items, onChange],
  );

  const moveDown = useCallback(
    (i: number) => {
      if (i >= items.length - 1) return;
      const next = [...items];
      [next[i], next[i + 1]] = [next[i + 1], next[i]];
      onChange(next);
    },
    [items, onChange],
  );

  const remove = useCallback(
    (i: number) => {
      onChange(items.filter((_, idx) => idx !== i));
    },
    [items, onChange],
  );

  const add = useCallback(() => {
    onChange([...items, createItem()]);
  }, [items, onChange, createItem]);

  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div
          key={keyExtractor(item, i)}
          className="flex items-start gap-2 rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-800/50"
        >
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => moveUp(i)}
              disabled={i === 0}
              className="rounded p-1 text-xs text-gray-400 hover:text-gray-700 disabled:opacity-30 dark:hover:text-gray-200"
              title="Yuxarı"
            >
              ▲
            </button>
            <button
              type="button"
              onClick={() => moveDown(i)}
              disabled={i === items.length - 1}
              className="rounded p-1 text-xs text-gray-400 hover:text-gray-700 disabled:opacity-30 dark:hover:text-gray-200"
              title="Aşağı"
            >
              ▼
            </button>
          </div>
          <div className="min-w-0 flex-1">{renderItem(item, i)}</div>
          {hideRemove ? null : (
            <button
              type="button"
              onClick={() => remove(i)}
              className="rounded p-1 text-red-400 hover:text-red-600"
              title="Sil"
            >
              ✕
            </button>
          )}
        </div>
      ))}
      {disableAdd ? null : (
        <button
          type="button"
          onClick={add}
          className="w-full rounded-lg border-2 border-dashed border-gray-300 py-2 text-sm text-gray-500 transition-colors hover:border-primary hover:text-primary dark:border-gray-600"
        >
          + {addLabel}
        </button>
      )}
    </div>
  );
}
