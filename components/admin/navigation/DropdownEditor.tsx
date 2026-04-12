/**
 * @file DropdownEditor.tsx
 * @description Sortable sub-links for a single top-level nav item (one dropdown level).
 *
 * WHY: Keeps parent `NavLinkEditor` smaller; reuses `SortableList` pattern.
 * HOW: `SortableList` of `NavLinkInput` rows without further nesting.
 * ALTERNATIVES: Nested `NavLinkEditor` with full features (rejected: max depth 1).
 *
 * @dependencies React, @/components/admin/shared/SortableList, @/lib/admin/nav-footer-form
 * @sideEffects none
 */

"use client";

import SortableList from "@/components/admin/shared/SortableList";
import { defaultNavLink, newId } from "@/lib/admin/nav-footer-form";
import type { NavLinkInput } from "@/lib/validations/nav-footer.schema";

import NavLinkEditor from "./NavLinkEditor";

type Props = {
  childrenLinks: NavLinkInput[];
  onChange: (next: NavLinkInput[]) => void;
};

export default function DropdownEditor({ childrenLinks, onChange }: Props) {
  const items = Array.isArray(childrenLinks) ? childrenLinks : [];
  return (
    <div className="mt-3 rounded-lg border border-dashed border-gray-300 p-3 dark:border-gray-600">
      <p className="mb-2 text-xs font-semibold uppercase text-gray-500">Alt keçidlər</p>
      <SortableList<NavLinkInput>
        items={items}
        onChange={onChange}
        keyExtractor={(item) => item.id}
        createItem={() => ({ ...defaultNavLink(), id: newId("sub") })}
        addLabel="Alt link əlavə et"
        renderItem={(item, index) => (
          <NavLinkEditor
            link={item}
            depth={1}
            onChange={(next) => {
              const cp = [...items];
              cp[index] = next;
              onChange(cp);
            }}
          />
        )}
      />
    </div>
  );
}
