import type {
  ApiPath,
  ApiResult,
  DashboardResponse,
  HealthResponse,
  ItemsResponse,
} from '../types/api';
import { apiGet } from './apiClient';

export async function getHealth(signal?: AbortSignal): Promise<HealthResponse> {
  return (await apiGet<HealthResponse>('/api/v1/health', signal)).data;
}

export async function getDashboard(signal?: AbortSignal): Promise<DashboardResponse> {
  return (await apiGet<DashboardResponse>('/api/v1/dashboard', signal)).data;
}

export async function getItems(signal?: AbortSignal): Promise<ItemsResponse> {
  return (await apiGet<ItemsResponse>('/api/v1/items', signal)).data;
}

/** Fetch any endpoint without assuming its shape, for the API explorer. */
export function getRawResponse(path: ApiPath, signal?: AbortSignal): Promise<ApiResult<unknown>> {
  return apiGet<unknown>(path, signal);
}
