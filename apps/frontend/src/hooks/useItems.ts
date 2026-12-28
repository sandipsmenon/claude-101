import { useQuery } from '@tanstack/react-query';
import { getItems } from '../services/dashboardService';
import { queryKeys } from './queryKeys';

export function useItems() {
  return useQuery({
    queryKey: queryKeys.items,
    queryFn: ({ signal }) => getItems(signal),
  });
}
