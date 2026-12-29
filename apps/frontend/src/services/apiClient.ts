import type { ApiPath, ApiResult } from '../types/api';

/** A failed API call. `status` is undefined when no response arrived. */
export class ApiError extends Error {
  readonly status: number | undefined;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function getBaseUrl(): string {
  const baseUrl = import.meta.env.VITE_API_BASE_URL;
  if (!baseUrl) {
    throw new ApiError('VITE_API_BASE_URL is not set. Copy .env.example to .env and restart.');
  }
  return baseUrl.replace(/\/+$/, '');
}

/** Replace each `{name}` in a contract path, for example `/hosts/{host_id}`, with its value. */
function fillPath(path: ApiPath, params: Record<string, string>): string {
  return path.replace(/\{(\w+)\}/g, (_, name: string) => {
    const value = params[name];
    if (!value) throw new Error(`No value for "${name}" in ${path}.`);
    return encodeURIComponent(value);
  });
}

/** The only function in the app that calls `fetch`. */
export async function apiGet<T>(
  path: ApiPath,
  signal?: AbortSignal,
  params: Record<string, string> = {},
): Promise<ApiResult<T>> {
  const url = `${getBaseUrl()}${fillPath(path, params)}`;
  const startedAt = performance.now();

  let response: Response;
  try {
    response = await fetch(url, { headers: { Accept: 'application/json' }, signal });
  } catch (error) {
    // TanStack Query cancels requests on unmount. That is not a failure to report.
    if (signal?.aborted) throw error;
    throw new ApiError('Could not reach the API. Check that the backend is running.');
  }

  if (!response.ok) {
    throw new ApiError(`The API answered with status ${response.status}.`, response.status);
  }

  let data: T;
  try {
    data = (await response.json()) as T;
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError('The API sent a response that is not valid JSON.', response.status);
  }

  return { data, status: response.status, durationMs: Math.round(performance.now() - startedAt) };
}
