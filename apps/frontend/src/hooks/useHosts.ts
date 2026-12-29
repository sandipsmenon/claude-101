import { useQuery } from '@tanstack/react-query';
import { getHosts } from '../services/hostsService';
import { queryKeys } from './queryKeys';

export function useHosts() {
  return useQuery({
    queryKey: queryKeys.hosts,
    queryFn: ({ signal }) => getHosts(signal),
  });
}
