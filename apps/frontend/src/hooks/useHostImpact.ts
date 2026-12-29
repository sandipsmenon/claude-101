import { useQuery } from '@tanstack/react-query';
import { getHostImpact } from '../services/hostsService';
import { queryKeys } from './queryKeys';

export function useHostImpact(hostId: string) {
  return useQuery({
    queryKey: queryKeys.hostImpact(hostId),
    queryFn: ({ signal }) => getHostImpact(hostId, signal),
  });
}
