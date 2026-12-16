'use client';

import { useQuery } from '@tanstack/react-query';
import { billingApi, type Order } from './billing.api';

/** Order as recorded by the backend. Payment outcome pages read this, never the checkout callback. */
export function useOrder(orderId: string | null, options: { refetchWhile?: (o: Order) => boolean } = {}) {
  return useQuery({
    queryKey: ['orders', orderId],
    queryFn: () => billingApi.getOrder(orderId as string),
    enabled: Boolean(orderId),
    retry: false,
    refetchInterval: (query) => {
      const order = query.state.data;
      return order && options.refetchWhile?.(order) ? 5000 : false;
    },
  });
}
