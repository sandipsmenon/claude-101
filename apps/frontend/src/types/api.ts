/** API types come from the backend's OpenAPI contract. Do not redeclare them here. */
export type {
  ApiPath,
  DashboardResponse,
  HealthResponse,
  Item,
  ItemsResponse,
} from '@playbook/api-contracts';

/** A response body together with how the server answered. */
export interface ApiResult<T> {
  data: T;
  status: number;
  durationMs: number;
}
