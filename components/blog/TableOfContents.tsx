"use client";

import { useEffect, useRef, useState } from "react";

export type TocItem = {
  id: string;
  level: 2 | 3;
  text: string;
};

type Props = {
  items: TocItem[];
  /** Visible heading above the list (defaults to Azerbaijani). */
  heading?: string;
};

export default function TableOfContents({ items, heading = "Mündəricat" }: Props) {
  const [activeId, setActiveId] = useState<string>(() => items[0]?.id ?? "");
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    if (!items.length) return;

    const callback: IntersectionObserverCallback = (entries) => {
      const visible = entries.filter((e) => e.isIntersecting);
      if (visible.length > 0) {
        visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        setActiveId(visible[0].target.id);
      }
    };

    observerRef.current = new IntersectionObserver(callback, {
      rootMargin: "-80px 0px -60% 0px",
      threshold: 0,
    });

    const ids = items.map((i) => i.id);
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observerRef.current.observe(el);
    }

    return () => observerRef.current?.disconnect();
  }, [items]);

  if (!items.length) return null;

  return (
    <nav aria-label="Table of contents" className="space-y-1 text-sm">
      <p className="mb-3 font-semibold text-[var(--color-text)]">{heading}</p>
      <ul className="space-y-1">
        {items.map((item) => {
          const isActive = activeId === item.id;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById(item.id)?.scrollIntoView({ behavior: "smooth" });
                }}
                className={[
                  "block rounded px-2 py-1 transition-colors",
                  item.level === 3 ? "pl-5" : "",
                  isActive
                    ? "bg-[var(--color-accent-muted)] font-medium text-[var(--color-accent)]"
                    : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]",
                ].join(" ")}
              >
                {item.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
