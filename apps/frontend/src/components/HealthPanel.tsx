import { useHealth } from '../hooks/useHealth';
import { Panel } from './Panel';
import { StatusBadge } from './StatusBadge';
import { QueryState } from './QueryState';

export function HealthPanel() {
  const health = useHealth();

  return (
    <Panel title="API health">
      <QueryState query={health} label="API health">
        {(data) => (
          <dl className="grid gap-x-8 gap-y-4 px-4 py-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-muted">Status</dt>
              <dd className="mt-1">
                <StatusBadge status={data.status} />
              </dd>
            </div>
            <div>
              <dt className="text-muted">Service</dt>
              <dd className="mt-1 font-mono">{data.service}</dd>
            </div>
            <div>
              <dt className="text-muted">Version</dt>
              <dd className="mt-1 font-mono">{data.version}</dd>
            </div>
          </dl>
        )}
      </QueryState>
    </Panel>
  );
}
