import { Link } from 'react-router';
import { useHosts } from '../hooks/useHosts';
import type { Host, HostsSummary } from '../types/api';
import { formatLabel, formatList, formatPercent } from '../utils/format';
import { DataTable, type Column } from './DataTable';
import { Panel } from './Panel';
import { QueryState } from './QueryState';
import { StatusBadge } from './StatusBadge';

const COLUMNS: Column<Host>[] = [
  {
    header: 'Hostname',
    render: (host) => (
      <Link to={`/hosts/${host.id}`} className="text-accent font-mono underline underline-offset-4">
        {host.hostname}
      </Link>
    ),
  },
  { header: 'Status', render: (host) => <StatusBadge status={host.status} /> },
  { header: 'Environment', render: (host) => formatLabel(host.environment) },
  { header: 'CPU', render: (host) => formatPercent(host.usage?.cpu_percent) },
  { header: 'Memory', render: (host) => formatPercent(host.usage?.memory_percent) },
  {
    header: 'Projects',
    render: (host) => formatList(host.projects.map((project) => project.name)),
  },
];

function describeSummary({ offline, strained, healthy }: HostsSummary): string {
  return `${offline} offline, ${strained} strained, ${healthy} healthy`;
}

export function HostsPanel() {
  const hosts = useHosts();

  return (
    <Panel
      title="Hosts"
      actions={
        hosts.data && <p className="text-muted text-sm">{describeSummary(hosts.data.summary)}</p>
      }
    >
      <QueryState query={hosts} label="hosts">
        {(data) => (
          <DataTable
            caption="Hosts that run the projects"
            columns={COLUMNS}
            rows={data.hosts}
            getRowKey={(host) => host.id}
            emptyMessage="No hosts yet. Add one to the hosts service in apps/backend."
          />
        )}
      </QueryState>
    </Panel>
  );
}
