import { useItems } from '../hooks/useItems';
import type { Item } from '../types/api';
import { DataTable, type Column } from './DataTable';
import { Panel } from './Panel';
import { QueryState } from './QueryState';
import { StatusBadge } from './StatusBadge';

const COLUMNS: Column<Item>[] = [
  { header: 'ID', render: (item) => <span className="text-muted font-mono">{item.id}</span> },
  { header: 'Name', render: (item) => item.name },
  { header: 'Type', render: (item) => <span className="font-mono">{item.type}</span> },
  { header: 'Status', render: (item) => <StatusBadge status={item.status} /> },
];

export function ItemsPanel() {
  const items = useItems();

  return (
    <Panel title="Projects">
      <QueryState query={items} label="projects">
        {(data) => (
          <DataTable
            caption="Projects in this monorepo"
            columns={COLUMNS}
            rows={data.items}
            getRowKey={(item) => item.id}
            emptyMessage="No projects yet. Add one to the items service in apps/backend."
          />
        )}
      </QueryState>
    </Panel>
  );
}
