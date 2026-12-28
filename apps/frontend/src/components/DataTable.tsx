import type { ReactNode } from 'react';

export interface Column<Row> {
  header: string;
  render: (row: Row) => ReactNode;
}

interface DataTableProps<Row> {
  /** Describes the table to assistive technology. */
  caption: string;
  columns: Column<Row>[];
  rows: Row[];
  getRowKey: (row: Row) => string | number;
  emptyMessage: string;
}

export function DataTable<Row>({
  caption,
  columns,
  rows,
  getRowKey,
  emptyMessage,
}: DataTableProps<Row>) {
  if (rows.length === 0) {
    return <p className="text-muted px-4 py-6 text-sm">{emptyMessage}</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="text-muted border-line border-b">
          <tr>
            {columns.map((column) => (
              <th key={column.header} scope="col" className="px-4 py-2.5 font-medium">
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-line divide-y">
          {rows.map((row) => (
            <tr key={getRowKey(row)} className="hover:bg-raised">
              {columns.map((column) => (
                <td key={column.header} className="px-4 py-3 whitespace-nowrap">
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
