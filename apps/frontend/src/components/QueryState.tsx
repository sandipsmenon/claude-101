import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Button } from './Button';

interface QueryStateProps<T> {
  query: UseQueryResult<T>;
  /** What is loading, in lower case: "projects" gives "Loading projects…". */
  label: string;
  children: (data: T) => ReactNode;
}

/** Renders the loading, error, or success state of a query, the same way everywhere. */
export function QueryState<T>({ query, label, children }: QueryStateProps<T>) {
  if (query.isPending) {
    return (
      <p role="status" className="text-muted px-4 py-6 text-sm">
        Loading {label}…
      </p>
    );
  }

  if (query.isError) {
    return (
      <div role="alert" className="flex flex-wrap items-center justify-between gap-4 px-4 py-6">
        <div>
          <p className="text-bad text-sm font-medium">Could not load {label}</p>
          <p className="text-muted mt-1 text-sm">{query.error.message}</p>
        </div>
        <Button onClick={() => void query.refetch()} disabled={query.isFetching}>
          {query.isFetching ? 'Retrying…' : 'Try again'}
        </Button>
      </div>
    );
  }

  return <>{children(query.data)}</>;
}
