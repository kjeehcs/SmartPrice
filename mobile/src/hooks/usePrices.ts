import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { deletePrice, fetchPrices, insertPrice } from '@/services/priceService';
import type { PriceRecordInsert } from '@/types';

export const PRICES_KEY = ['prices'] as const;

export function usePrices() {
  return useQuery({
    queryKey: PRICES_KEY,
    queryFn: fetchPrices,
    staleTime: 1000 * 60 * 2,
  });
}

export function useAddPrice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (record: PriceRecordInsert) => insertPrice(record),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRICES_KEY });
    },
  });
}

export function useDeletePrice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deletePrice(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRICES_KEY });
    },
  });
}
