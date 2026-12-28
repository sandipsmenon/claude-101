import { useQuery } from '@tanstack/react-query';
import { getRawResponse } from '../services/dashboardService';
import type { ApiPath } from '../types/api';
import { queryKeys } from './queryKeys';

export function useRawResponse(path: ApiPath) {
  return useQuery({
    queryKey: queryKeys.rawResponse(path),
    queryFn: ({ signal }) => getRawResponse(path, signal),
  });
}
