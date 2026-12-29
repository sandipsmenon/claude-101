/**
 * Friendly names for the generated API types.
 *
 * `schema.d.ts` is generated from `openapi.json`, which is exported from the
 * FastAPI app. Never edit either by hand: run `make contracts`.
 */
import type { components, paths } from './schema';

type Schemas = components['schemas'];

export type HealthResponse = Schemas['HealthResponse'];
export type DashboardResponse = Schemas['DashboardResponse'];
export type DashboardMetrics = Schemas['DashboardMetrics'];
export type ItemsResponse = Schemas['ItemsResponse'];
export type Item = Schemas['Item'];
export type ItemStatus = Schemas['ItemStatus'];
export type HostsResponse = Schemas['HostsResponse'];
export type HostsSummary = Schemas['HostsSummary'];
export type Host = Schemas['Host'];
export type HostEnvironment = Schemas['HostEnvironment'];
export type HostStatus = Schemas['HostStatus'];
export type HostUsage = Schemas['HostUsage'];
export type HostImpact = Schemas['HostImpact'];
export type ProjectImpact = Schemas['ProjectImpact'];
export type HostedProject = Schemas['HostedProject'];
export type OperationalStatus = Schemas['OperationalStatus'];

/** Every path the backend serves, for example `/api/v1/health`. */
export type ApiPath = keyof paths;
