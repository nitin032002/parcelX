import { apiRequest } from '../lib/api-client';
import { normalizeTrackingNumber } from '../lib/formatters';
import type {
  CreateParcelRequest,
  ParcelResponse,
  ParcelTrackingResponse,
} from '../types/api';

export function trackParcel(trackingNumber: string): Promise<ParcelTrackingResponse> {
  const normalized = normalizeTrackingNumber(trackingNumber);
  return apiRequest<ParcelTrackingResponse>(`/api/parcels/${encodeURIComponent(normalized)}`);
}

export function createParcel(payload: CreateParcelRequest): Promise<ParcelResponse> {
  return apiRequest<ParcelResponse>('/api/parcels', {
    method: 'POST',
    body: payload,
  });
}

export function getMyParcels(): Promise<ParcelResponse[]> {
  return apiRequest<ParcelResponse[]>('/api/parcels/mine');
}

export function cancelOwnParcel(trackingNumber: string): Promise<ParcelResponse> {
  const normalized = normalizeTrackingNumber(trackingNumber);
  return apiRequest<ParcelResponse>(`/api/parcels/${encodeURIComponent(normalized)}/cancel`, {
    method: 'PATCH',
  });
}
