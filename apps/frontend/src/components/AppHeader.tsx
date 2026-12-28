import { useHealth } from '../hooks/useHealth';
import { StatusBadge } from './StatusBadge';

export function AppHeader() {
  const health = useHealth();

  return (
    <header className="border-line bg-surface flex h-14 items-center justify-between gap-4 border-b px-4 md:px-6">
      <span className="flex items-center gap-2.5 font-semibold">
        <span aria-hidden="true" className="text-accent font-mono">
          &gt;_
        </span>
        Engineering Playbook
      </span>
      <span className="flex items-center gap-2 text-sm">
        <span className="text-muted">API</span>
        {health.isPending ? (
          <span className="text-muted">Checking…</span>
        ) : (
          <StatusBadge status={health.isError ? 'unreachable' : health.data.status} />
        )}
      </span>
    </header>
  );
}
