import { apiRequest } from '../lib/api-client';
import { normalizeTrackingNumber } from '../lib/formatters';
import type { ParcelResponse, ParcelStatus, UpdateParcelStatusRequest } from '../types/api';

export function getAssignedParcels(): Promise<ParcelResponse[]> {
  return apiRequest<ParcelResponse[]>('/api/delivery/parcels');
}

export function updateCourierParcelStatus(
  trackingNumber: string,
  status: ParcelStatus,
  note?: string,
): Promise<ParcelResponse> {
  const normalized = normalizeTrackingNumber(trackingNumber);
  const body: UpdateParcelStatusRequest = { status, note };
  return apiRequest<ParcelResponse>(`/api/delivery/parcels/${encodeURIComponent(normalized)}/status`, {
    method: 'PATCH',
    body,
  });
}
