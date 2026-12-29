import { describe, expect, it, vi } from 'vitest';
import { apiGet, ApiError } from '../../services/apiClient';
import { healthFixture, mockApi } from '../testUtils';

describe('apiGet', () => {
  it('requests the path on the configured base URL', async () => {
    const fetchMock = mockApi();

    const result = await apiGet('/api/v1/health');

    expect(fetchMock).toHaveBeenCalledWith('http://api.test/api/v1/health', expect.anything());
    expect(result).toMatchObject({ data: healthFixture, status: 200 });
    expect(result.durationMs).toBeGreaterThanOrEqual(0);
  });

  it('accepts a base URL with a trailing slash', async () => {
    vi.stubEnv('VITE_API_BASE_URL', 'http://api.test/');
    const fetchMock = mockApi();

    await apiGet('/api/v1/health');

    expect(fetchMock).toHaveBeenCalledWith('http://api.test/api/v1/health', expect.anything());
  });

  it('fills in and encodes path parameters', async () => {
    const fetchMock = mockApi();

    await apiGet('/api/v1/hosts/{host_id}/impact', undefined, { host_id: 'a/b' });

    expect(fetchMock).toHaveBeenCalledWith(
      'http://api.test/api/v1/hosts/a%2Fb/impact',
      expect.anything(),
    );
  });

  it('rejects a path parameter without a value', async () => {
    const fetchMock = mockApi();

    await expect(apiGet('/api/v1/hosts/{host_id}/impact')).rejects.toThrow(
      'No value for "host_id"',
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('reports the status code when the API answers with an error', async () => {
    mockApi({ '/api/v1/health': () => new Response('', { status: 503 }) });

    const error: unknown = await apiGet('/api/v1/health').catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 503, message: 'The API answered with status 503.' });
  });

  it('explains when the API cannot be reached', async () => {
    mockApi({ '/api/v1/health': () => Promise.reject(new TypeError('Failed to fetch')) });

    await expect(apiGet('/api/v1/health')).rejects.toThrow('Could not reach the API');
  });

  it('explains when the body is not JSON', async () => {
    mockApi({ '/api/v1/health': () => new Response('<html>') });

    await expect(apiGet('/api/v1/health')).rejects.toThrow('not valid JSON');
  });

  it('explains when the base URL is missing', async () => {
    vi.stubEnv('VITE_API_BASE_URL', '');

    await expect(apiGet('/api/v1/health')).rejects.toThrow('VITE_API_BASE_URL is not set');
  });

  it('passes cancellation through instead of reporting an API failure', async () => {
    const abort = new DOMException('Aborted', 'AbortError');
    mockApi({ '/api/v1/health': () => Promise.reject(abort) });

    await expect(apiGet('/api/v1/health', AbortSignal.abort())).rejects.toBe(abort);
  });
});
