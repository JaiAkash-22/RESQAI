import type { ReactNode } from "react";
import { EmptyState } from "@/components/operations/empty-state";

export interface DataTableColumn<T> {
  id: string;
  header: string;
  cell: (row: T) => ReactNode;
}

interface DataTableProps<T extends { id: string }> {
  caption: string;
  columns: readonly DataTableColumn<T>[];
  rows: readonly T[];
  emptyTitle: string;
  emptyDescription: string;
}

export function DataTable<T extends { id: string }>({
  caption,
  columns,
  rows,
  emptyTitle,
  emptyDescription,
}: DataTableProps<T>) {
  if (rows.length === 0) {
    return (
      <EmptyState
        heading={false}
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border bg-card">
      <table className="w-full min-w-[36rem] border-collapse text-sm">
        <caption className="caption-top px-4 py-3 text-left text-sm text-muted-foreground">
          {caption}
        </caption>
        <thead>
          <tr className="border-t bg-muted/40">
            {columns.map((column) => (
              <th
                key={column.id}
                scope="col"
                className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground"
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-t">
              {columns.map((column) => (
                <td key={column.id} className="px-4 py-3 align-top">
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
