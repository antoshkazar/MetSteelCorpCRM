import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  assignOrderBillets,
  attachOrderTrips,
  createOrder,
  fetchOrderDetails,
  fetchOrders,
  removeOrderBillet,
  detachOrderTrip,
  updateOrder,
} from './api';
import type {
  ClientOrder,
  CreateOrderPayload,
  OrderDetailsResponse,
  UpdateOrderPayload,
} from './types';

const keys = {
  orders: ['orders'] as const,
  orderDetails: (id: string) => ['orders', 'details', id] as const,
};

export const useOrders = () =>
  useQuery<ClientOrder[]>({
    queryKey: keys.orders,
    queryFn: fetchOrders,
  });

export const useOrderDetails = (id?: string) =>
  useQuery<OrderDetailsResponse>({
    queryKey: id ? keys.orderDetails(id) : ['orders', 'details', 'none'],
    queryFn: () => fetchOrderDetails(id as string),
    enabled: Boolean(id),
  });

export const useCreateOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateOrderPayload) => createOrder(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.orders });
    },
  });
};

export const useUpdateOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateOrderPayload }) =>
      updateOrder(id, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: keys.orders });
      queryClient.invalidateQueries({ queryKey: keys.orderDetails(variables.id) });
    },
  });
};

export const useAssignOrderBillets = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, billetIds }: { id: string; billetIds: string[] }) =>
      assignOrderBillets(id, billetIds),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: keys.orders });
      queryClient.invalidateQueries({ queryKey: keys.orderDetails(variables.id) });
      queryClient.invalidateQueries({ queryKey: ['billets'], exact: false });
    },
  });
};

export const useAttachOrderTrips = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, tripIds }: { id: string; tripIds: string[] }) =>
      attachOrderTrips(id, tripIds),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: keys.orders });
      queryClient.invalidateQueries({ queryKey: keys.orderDetails(variables.id) });
      queryClient.invalidateQueries({ queryKey: ['logistics', 'trips'], exact: false });
    },
  });
};

export const useRemoveOrderBillet = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, billetId }: { id: string; billetId: string }) =>
      removeOrderBillet(id, billetId),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: keys.orders });
      queryClient.invalidateQueries({ queryKey: keys.orderDetails(variables.id) });
      queryClient.invalidateQueries({ queryKey: ['billets'], exact: false });
    },
  });
};

export const useDetachOrderTrip = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, tripId }: { id: string; tripId: string }) =>
      detachOrderTrip(id, tripId),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: keys.orders });
      queryClient.invalidateQueries({ queryKey: keys.orderDetails(variables.id) });
      queryClient.invalidateQueries({ queryKey: ['logistics', 'trips'], exact: false });
    },
  });
};
