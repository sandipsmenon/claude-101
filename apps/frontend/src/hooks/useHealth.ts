import { useQuery } from '@tanstack/react-query';
import { getHealth } from '../services/dashboardService';
import { queryKeys } from './queryKeys';

const HEALTH_POLL_INTERVAL_MS = 30_000;

export function useHealth() {
  return useQuery({
    queryKey: queryKeys.health,
    queryFn: ({ signal }) => getHealth(signal),
    refetchInterval: HEALTH_POLL_INTERVAL_MS,
  });
}
