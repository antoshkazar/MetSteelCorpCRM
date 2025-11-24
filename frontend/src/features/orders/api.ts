import { apiClient } from '../../lib/apiClient';
import type {
  ClientOrder,
  CreateOrderPayload,
  UpdateOrderPayload,
  OrderDetailsResponse,
} from './types';

export const fetchOrders = async (): Promise<ClientOrder[]> => {
  const { data } = await apiClient.get('/orders');
  return data;
};

export const fetchOrderDetails = async (
  id: string,
): Promise<OrderDetailsResponse> => {
  const { data } = await apiClient.get(`/orders/${id}/details`);
  return data;
};

export const createOrder = async (payload: CreateOrderPayload) => {
  const { data } = await apiClient.post('/orders', payload);
  return data;
};

export const updateOrder = async (id: string, payload: UpdateOrderPayload) => {
  const { data } = await apiClient.patch(`/orders/${id}`, payload);
  return data;
};

export const assignOrderBillets = async (id: string, billetIds: string[]) => {
  const { data } = await apiClient.post(`/orders/${id}/billets`, {
    billetIds,
  });
  return data;
};

export const attachOrderTrips = async (id: string, tripIds: string[]) => {
  const { data } = await apiClient.post(`/orders/${id}/trips`, { tripIds });
  return data;
};

export const removeOrderBillet = async (id: string, billetId: string) => {
  const { data } = await apiClient.delete(`/orders/${id}/billets/${billetId}`);
  return data;
};

export const detachOrderTrip = async (id: string, tripId: string) => {
  const { data } = await apiClient.delete(`/orders/${id}/trips/${tripId}`);
  return data;
};
