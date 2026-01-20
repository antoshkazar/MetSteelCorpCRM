import { apiClient } from '../../lib/apiClient';
import type {
  Machine,
  Trip,
  LoadingSuggestionRequest,
  LoadingSuggestionResponse,
  CreateMachinePayload,
  CreateTripPayload,
  AssignTripBilletPayload,
  UpdateTripPayload,
} from './types';

export const fetchMachines = async (): Promise<Machine[]> => {
  const { data } = await apiClient.get('/logistics/machines');
  return data;
};

export const fetchTrips = async (): Promise<Trip[]> => {
  const { data } = await apiClient.get('/logistics/trips');
  return data;
};

export const createTrip = async (payload: CreateTripPayload) => {
  const { data } = await apiClient.post('/logistics/trips', payload);
  return data;
};

export const updateTrip = async (
  tripId: string,
  payload: UpdateTripPayload,
) => {
  console.log(`[API] Updating trip ${tripId} with payload:`, payload);
  const { data } = await apiClient.patch(`/logistics/trips/${tripId}`, payload);
  console.log(`[API] Trip update response:`, data);
  return data;
};

export const requestLoadingSuggestion = async (
  payload: LoadingSuggestionRequest,
): Promise<LoadingSuggestionResponse> => {
  const { data } = await apiClient.post(
    '/logistics/loading-suggestion',
    payload,
  );
  return data;
};

export const createMachine = async (payload: CreateMachinePayload) => {
  const { data } = await apiClient.post('/logistics/machines', payload);
  return data;
};

export const assignTripBillet = async (payload: AssignTripBilletPayload) => {
  const { tripId, ...rest } = payload;
  const { data } = await apiClient.post(
    `/logistics/trips/${tripId}/billets`,
    rest,
  );
  return data;
};

export const removeTripBillet = async (tripId: string, billetId: string) => {
  const { data } = await apiClient.delete(
    `/logistics/trips/${tripId}/billets/${billetId}`,
  );
  return data;
};
