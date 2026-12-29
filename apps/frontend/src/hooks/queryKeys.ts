import type { ApiPath } from '../types/api';

/** Every TanStack Query key in the app, so that invalidation never relies on loose strings. */
export const queryKeys = {
  health: ['health'],
  dashboard: ['dashboard'],
  items: ['items'],
  hosts: ['hosts'],
  hostImpact: (hostId: string) => ['hosts', hostId, 'impact'],
  rawResponse: (path: ApiPath) => ['raw-response', path],
} as const;
