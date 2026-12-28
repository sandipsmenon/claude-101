import { HealthPanel } from '../components/HealthPanel';
import { ItemsPanel } from '../components/ItemsPanel';
import { PageHeading } from '../components/PageHeading';
import { Panel } from '../components/Panel';
import { QueryState } from '../components/QueryState';
import { StatusBadge } from '../components/StatusBadge';
import { useDashboard } from '../hooks/useDashboard';

export function OverviewPage() {
  const dashboard = useDashboard();

  return (
    <>
      <PageHeading
        title={dashboard.data?.title ?? 'Overview'}
        description={dashboard.data?.description ?? 'The state of this monorepo at a glance.'}
      />
      <Panel title="Summary">
        <QueryState query={dashboard} label="summary">
          {({ metrics }) => (
            <dl className="divide-line grid divide-y text-sm sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <div className="px-4 py-4">
                <dt className="text-muted">Projects</dt>
                <dd className="mt-1 text-2xl font-semibold tabular-nums">
                  {metrics.total_projects}
                </dd>
              </div>
              <div className="px-4 py-4">
                <dt className="text-muted">Frontend</dt>
                <dd className="mt-2">
                  <StatusBadge status={metrics.frontend_status} />
                </dd>
              </div>
              <div className="px-4 py-4">
                <dt className="text-muted">Backend</dt>
                <dd className="mt-2">
                  <StatusBadge status={metrics.backend_status} />
                </dd>
              </div>
            </dl>
          )}
        </QueryState>
      </Panel>
      <HealthPanel />
      <ItemsPanel />
    </>
  );
}
