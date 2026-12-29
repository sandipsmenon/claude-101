import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { vi } from 'vitest';
import type {
  ApiPath,
  DashboardResponse,
  HealthResponse,
  Host,
  HostImpact,
  HostsResponse,
  Item,
  ItemsResponse,
} from '../types/api';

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

const strainedHost: Host = {
  id: 2,
  hostname: 'api-prod-1',
  environment: 'production',
  status: 'strained',
  usage: { cpu_percent: 71, memory_percent: 86 },
  projects: [
    { id: 1, name: 'Frontend Application' },
    { id: 2, name: 'Backend Application' },
  ],
};

export const hostsFixture: HostsResponse = {
  hosts: [
    {
      id: 4,
      hostname: 'spare-dev-1',
      environment: 'development',
      status: 'offline',
      usage: null,
      projects: [],
    },
    strainedHost,
  ],
  total: 2,
  summary: { healthy: 0, strained: 1, offline: 1 },
};

/** One project stays available without the host, and the other does not. */
export const hostImpactFixture: HostImpact = {
  host: strainedHost,
  projects: [
    { id: 1, name: 'Frontend Application', remaining_hosts: ['web-2'], stays_available: true },
    { id: 2, name: 'Backend Application', remaining_hosts: [], stays_available: false },
  ],
  all_stay_available: false,
};

type Responder = () => Response | Promise<Response>;

const DEFAULT_RESPONDERS: Partial<Record<ApiPath, Responder>> = {
  '/api/v1/health': () => Response.json(healthFixture),
  '/api/v1/dashboard': () => Response.json(dashboardFixture),
  '/api/v1/items': () => Response.json(itemsResponse),
  '/api/v1/hosts': () => Response.json(hostsFixture),
  '/api/v1/hosts/{host_id}/impact': () => Response.json(hostImpactFixture),
};

/** Whether an address belongs to a contract path. `{name}` stands for any single segment. */
function matchesPath(pathname: string, path: string): boolean {
  return new RegExp(`^${path.replace(/\{\w+\}/g, '[^/]+')}$`).test(pathname);
}

/** Replace the network with successful responses. Override paths to test other states. */
export function mockApi(overrides: Partial<Record<ApiPath, Responder>> = {}) {
  const responders = Object.entries({ ...DEFAULT_RESPONDERS, ...overrides });
  const fetchMock = vi.fn(async (input: string | URL | Request) => {
    const url = new URL(input instanceof Request ? input.url : input);
    const responder = responders.find(([path]) => matchesPath(url.pathname, path))?.[1];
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
