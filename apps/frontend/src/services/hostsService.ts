import type { HostImpact, HostsResponse } from '../types/api';
import { apiGet } from './apiClient';

export async function getHosts(signal?: AbortSignal): Promise<HostsResponse> {
  return (await apiGet<HostsResponse>('/api/v1/hosts', signal)).data;
}

export async function getHostImpact(hostId: string, signal?: AbortSignal): Promise<HostImpact> {
  const params = { host_id: hostId };
  return (await apiGet<HostImpact>('/api/v1/hosts/{host_id}/impact', signal, params)).data;
}
