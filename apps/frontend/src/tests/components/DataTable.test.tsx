import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DataTable, type Column } from '../../components/DataTable';

interface Row {
  id: number;
  name: string;
}

const columns: Column<Row>[] = [
  { header: 'ID', render: (row) => row.id },
  { header: 'Name', render: (row) => row.name },
];

function renderTable(rows: Row[]) {
  render(
    <DataTable
      caption="People"
      columns={columns}
      rows={rows}
      getRowKey={(row) => row.id}
      emptyMessage="Nobody here."
    />,
  );
}

describe('DataTable', () => {
  it('renders a captioned table with one row per record', () => {
    renderTable([
      { id: 1, name: 'Ada' },
      { id: 2, name: 'Grace' },
    ]);

    const table = screen.getByRole('table', { name: 'People' });
    expect(within(table).getByRole('columnheader', { name: 'Name' })).toBeInTheDocument();
    expect(within(table).getByRole('row', { name: '2 Grace' })).toBeInTheDocument();
  });

  it('explains an empty result', () => {
    renderTable([]);

    expect(screen.getByText('Nobody here.')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });
});
