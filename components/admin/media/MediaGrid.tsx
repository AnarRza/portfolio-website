/**
 * @file MediaGrid.tsx
 * @description Responsive 6/4/2 column grid wrapping `MediaCard` with light stagger on mount.
 *
 * WHY: Default admin view for scanning many thumbnails quickly.
 * HOW: CSS grid breakpoints + `motion.div` per cell (`useReducedMotion` zeros delays).
 * ALTERNATIVES: Masonry (rejected: inconsistent heights complicate selection UX).
 *
 * @dependencies framer-motion, react
 * @sideEffects none
 */

"use client";

import { useReducedMotion, motion } from "framer-motion";

import type { MediaFileDTO } from "@/lib/types/media";

import { MediaCard } from "./MediaCard";

export function MediaGrid({
  items,
  selected,
  onToggleSelect,
  onOpen,
}: {
  items: MediaFileDTO[];
  selected: Set<string>;
  onToggleSelect: (id: string) => void;
  onOpen: (id: string) => void;
}) {
  const reduce = useReducedMotion();
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
      {items.map((item, i) => (
        <motion.div
          key={item.id}
          layout
          initial={{ opacity: 0, y: reduce ? 0 : 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.2, delay: reduce ? 0 : Math.min(i * 0.04, 0.35) }}
        >
          <MediaCard
            item={item}
            selected={selected.has(item.id)}
            onToggleSelect={onToggleSelect}
            onOpen={onOpen}
          />
        </motion.div>
      ))}
    </div>
  );
}
