import { useQuery } from '@tanstack/react-query';
import { getDashboard } from '../services/dashboardService';
import { queryKeys } from './queryKeys';

export function useDashboard() {
  return useQuery({
    queryKey: queryKeys.dashboard,
    queryFn: ({ signal }) => getDashboard(signal),
  });
}
