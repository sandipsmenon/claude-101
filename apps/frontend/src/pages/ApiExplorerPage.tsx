import { useState } from 'react';
import { ApiResponseViewer } from '../components/ApiResponseViewer';
import { PageHeading } from '../components/PageHeading';
import type { ApiPath } from '../types/api';

const ENDPOINTS: ApiPath[] = ['/api/v1/health', '/api/v1/dashboard', '/api/v1/items'];

export function ApiExplorerPage() {
  const [path, setPath] = useState<ApiPath>('/api/v1/health');

  return (
    <>
      <PageHeading
        title="API explorer"
        description="Send a request to the backend and read the raw response."
      />
      <fieldset>
        <legend className="text-muted mb-2 text-sm">Endpoint</legend>
        <div className="flex flex-wrap gap-2">
          {ENDPOINTS.map((endpoint) => (
            <label
              key={endpoint}
              className="border-line bg-surface has-checked:border-accent has-checked:text-accent has-focus-visible:outline-accent cursor-pointer rounded-md border px-3 py-2 font-mono text-sm has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
            >
              <input
                type="radio"
                name="endpoint"
                value={endpoint}
                checked={endpoint === path}
                onChange={() => setPath(endpoint)}
                className="sr-only"
              />
              GET {endpoint}
            </label>
          ))}
        </div>
      </fieldset>
      <ApiResponseViewer path={path} />
    </>
  );
}
