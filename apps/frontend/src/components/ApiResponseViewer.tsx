import type { ApiPath } from '../types/api';
import { useRawResponse } from '../hooks/useRawResponse';
import { formatJson } from '../utils/format';
import { Button } from './Button';
import { Panel } from './Panel';
import { QueryState } from './QueryState';

interface ApiResponseViewerProps {
  path: ApiPath;
}

export function ApiResponseViewer({ path }: ApiResponseViewerProps) {
  const response = useRawResponse(path);

  return (
    <Panel
      title="Response"
      actions={
        <Button onClick={() => void response.refetch()} disabled={response.isFetching}>
          {response.isFetching ? 'Sending…' : 'Send again'}
        </Button>
      }
    >
      <QueryState query={response} label="response">
        {(result) => (
          <>
            <p className="border-line text-muted border-b px-4 py-2.5 font-mono text-sm">
              <span className="text-ok">{result.status}</span> in {result.durationMs} ms
            </p>
            {/* Focusable, so keyboard users can scroll wide responses. */}
            <pre
              // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
              tabIndex={0}
              aria-label={`Response body for ${path}`}
              role="region"
              className="overflow-x-auto p-4 font-mono text-sm leading-relaxed"
            >
              {formatJson(result.data)}
            </pre>
          </>
        )}
      </QueryState>
    </Panel>
  );
}
