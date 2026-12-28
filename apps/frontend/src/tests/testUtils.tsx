import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { vi } from 'vitest';
import type { ApiPath, DashboardResponse, HealthResponse, Item, ItemsResponse } from '../types/api';

export const healthFixture: HealthResponse = {
  status: 'healthy',
  service: 'backend',
  version: '1.0.0',
};

export const dashboardFixture: DashboardResponse = {
  title: 'Engineering Dashboard',
  description: 'AI-assisted engineering monorepo demonstration',
  metrics: { frontend_status: 'operational', backend_status: 'operational', total_projects: 2 },
};

export const itemsFixture: Item[] = [
  { id: 1, name: 'Frontend Application', type: 'React', status: 'active' },
  { id: 2, name: 'Backend Application', type: 'Python', status: 'inactive' },
];

const itemsResponse: ItemsResponse = { items: itemsFixture, total: itemsFixture.length };

type Responder = () => Response | Promise<Response>;

const DEFAULT_RESPONDERS: Partial<Record<ApiPath, Responder>> = {
  '/api/v1/health': () => Response.json(healthFixture),
  '/api/v1/dashboard': () => Response.json(dashboardFixture),
  '/api/v1/items': () => Response.json(itemsResponse),
};

/** Replace the network with successful responses. Override paths to test other states. */
export function mockApi(overrides: Partial<Record<ApiPath, Responder>> = {}) {
  const responders: Record<string, Responder | undefined> = { ...DEFAULT_RESPONDERS, ...overrides };
  const fetchMock = vi.fn(async (input: string | URL | Request) => {
    const url = new URL(input instanceof Request ? input.url : input);
    const responder = responders[url.pathname];
    if (!responder) throw new Error(`No mock for ${url.pathname}`);
    return responder();
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

/** A request that never finishes, for testing loading states. */
export const neverResponds: Responder = () => new Promise(() => {});

export function renderWithProviders(ui: ReactNode, { route = '/' }: { route?: string } = {}) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
    </QueryClientProvider>,
  );
}
