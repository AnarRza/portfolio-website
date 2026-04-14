"use client";

type Row = { path: string; count: number };

export function TopPagesTable({ rows }: { rows: Row[] }) {
  return (
    <div className="rounded-lg bg-white dark:bg-gray-800 p-4 shadow overflow-x-auto">
      <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">Top səhifələr</h2>
      <table className="min-w-full text-sm">
        <thead>
          <tr className="text-left text-gray-500 border-b border-gray-200 dark:border-gray-700">
            <th className="py-2 pr-4">Path</th>
            <th className="py-2">Baxış</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.path} className="border-b border-gray-100 dark:border-gray-700/60">
              <td className="py-2 pr-4 font-mono text-xs break-all">{r.path}</td>
              <td className="py-2">{r.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
