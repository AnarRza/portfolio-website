// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: CRM-style bulk actions (mark contacted, export) need row selection + column control in one surface.
// ⚡ DESIGN DECISION: Resize handles on `th` (mouse drag) — no external grid engine.
// 🔄 ALTERNATIVES: TanStack Table (rejected: Step 1 keeps deps minimal; can adopt later).
// ♿ ACCESSIBILITY: Select-all + row checkbox `aria-label`; table `caption` optional via prop.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

"use client";

import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { Table, THead, TBody, Tr, Th, Td } from "@/components/ui/table";

export interface DataColumn<T> {
  id: string;
  header: string;
  /** Cell content */
  cell: (row: T) => ReactNode;
  /** Initial width px */
  defaultWidth?: number;
}

export interface DataTableProps<T extends { id: string }> {
  columns: DataColumn<T>[];
  rows: T[];
  className?: string;
  caption?: string;
  onExportCsv?: (selected: T[]) => void;
  getRowId?: (row: T) => string;
}

/**
 * @pattern Controlled selection set in local state — parent can lift state if server mutations needed.
 */
export function DataTable<T extends { id: string }>({
  columns,
  rows,
  className,
  caption,
  onExportCsv,
  getRowId = (r) => r.id,
}: DataTableProps<T>) {
  const [widths, setWidths] = useState<Record<string, number>>(() =>
    Object.fromEntries(
      columns.map((c) => [c.id, c.defaultWidth ?? 160])
    )
  );
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [drag, setDrag] = useState<{ id: string; startX: number; startW: number } | null>(
    null
  );

  useEffect(() => {
    if (!drag) return;
    const onMove = (e: MouseEvent) => {
      const delta = e.clientX - drag.startX;
      setWidths((w) => ({
        ...w,
        [drag.id]: Math.max(80, drag.startW + delta),
      }));
    };
    const onUp = () => setDrag(null);
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
    return () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    };
  }, [drag]);

  const allSelected = rows.length > 0 && selected.size === rows.length;
  const someSelected = selected.size > 0 && !allSelected;

  const toggleAll = () => {
    if (allSelected) setSelected(new Set());
    else setSelected(new Set(rows.map(getRowId)));
  };

  const toggleRow = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectedRows = rows.filter((r) => selected.has(getRowId(r)));

  const exportCsv = () => {
    if (!onExportCsv) return;
    onExportCsv(selectedRows.length ? selectedRows : rows);
  };

  return (
    <div className={cn("space-y-3", className)}>
      {onExportCsv ? (
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={exportCsv}>
            Export CSV
          </Button>
        </div>
      ) : null}
      <Table>
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <THead>
          <Tr>
            <Th className="w-10">
              <input
                ref={(el) => {
                  if (el) el.indeterminate = someSelected;
                }}
                type="checkbox"
                className="h-4 w-4 rounded border-border"
                aria-label="Select all rows"
                checked={allSelected}
                onChange={toggleAll}
              />
            </Th>
            {columns.map((col) => (
              <Th
                key={col.id}
                className="relative"
                style={{ width: widths[col.id], minWidth: 80 }}
              >
                <span className="pr-2">{col.header}</span>
                <button
                  type="button"
                  aria-label={`Resize ${col.header} column`}
                  className="absolute right-0 top-0 h-full w-1 cursor-col-resize bg-transparent hover:bg-accent/40"
                  onMouseDown={(e) =>
                    setDrag({
                      id: col.id,
                      startX: e.clientX,
                      startW: widths[col.id],
                    })
                  }
                />
              </Th>
            ))}
          </Tr>
        </THead>
        <TBody>
          {rows.map((row) => {
            const id = getRowId(row);
            return (
              <Tr key={id}>
                <Td>
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-border"
                    aria-label={`Select row ${id}`}
                    checked={selected.has(id)}
                    onChange={() => toggleRow(id)}
                  />
                </Td>
                {columns.map((col) => (
                  <Td key={col.id}>{col.cell(row)}</Td>
                ))}
              </Tr>
            );
          })}
        </TBody>
      </Table>
    </div>
  );
}
