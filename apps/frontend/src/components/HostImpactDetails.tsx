import type { HostImpact, ProjectImpact } from '../types/api';
import { formatLabel, formatList, formatPercent } from '../utils/format';
import { DataTable, type Column } from './DataTable';
import { StatusBadge } from './StatusBadge';

const COLUMNS: Column<ProjectImpact>[] = [
  { header: 'Project', render: (project) => project.name },
  {
    header: 'Without this host',
    render: (project) => (
      <StatusBadge status={project.stays_available ? 'available' : 'unavailable'} />
    ),
  },
  {
    header: 'Remaining hosts',
    render: (project) => <span className="font-mono">{formatList(project.remaining_hosts)}</span>,
  },
];

function describeImpact({ projects, all_stay_available }: HostImpact): string {
  if (projects.length === 0) return 'No project runs on this host.';
  if (all_stay_available) return 'Every project stays available without this host.';
  const lost = projects.filter((project) => !project.stays_available);
  return `Not available without this host: ${formatList(lost.map((project) => project.name))}.`;
}

interface HostImpactDetailsProps {
  impact: HostImpact;
}

/** One host, and what happens to its projects without it. */
export function HostImpactDetails({ impact }: HostImpactDetailsProps) {
  const { host, projects } = impact;

  return (
    <>
      <dl className="border-line grid grid-cols-2 gap-x-8 gap-y-4 border-b px-4 py-4 text-sm sm:grid-cols-4">
        <div>
          <dt className="text-muted">Status</dt>
          <dd className="mt-1">
            <StatusBadge status={host.status} />
          </dd>
        </div>
        <div>
          <dt className="text-muted">Environment</dt>
          <dd className="mt-1">{formatLabel(host.environment)}</dd>
        </div>
        <div>
          <dt className="text-muted">CPU</dt>
          <dd className="mt-1">{formatPercent(host.usage?.cpu_percent)}</dd>
        </div>
        <div>
          <dt className="text-muted">Memory</dt>
          <dd className="mt-1">{formatPercent(host.usage?.memory_percent)}</dd>
        </div>
      </dl>
      <div className="px-4 py-4">
        <p className="font-medium">{describeImpact(impact)}</p>
        {projects.length > 0 && (
          <p className="text-muted mt-1 text-sm">
            The spare capacity of the remaining hosts is not checked.
          </p>
        )}
      </div>
      {projects.length > 0 && (
        <div className="border-line border-t">
          <DataTable
            caption={`Projects on ${host.hostname}`}
            columns={COLUMNS}
            rows={projects}
            getRowKey={(project) => project.id}
            emptyMessage="No project runs on this host."
          />
        </div>
      )}
    </>
  );
}
