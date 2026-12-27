import { apiRequest } from '../lib/api-client';
import { normalizeTrackingNumber } from '../lib/formatters';
import type {
  AssignCourierRequest,
  CreateStaffAccountRequest,
  ParcelResponse,
  StaffAccountResponse,
} from '../types/api';

export function getAllParcelsAdmin(): Promise<ParcelResponse[]> {
  return apiRequest<ParcelResponse[]>('/api/admin/parcels');
}

export function assignCourierToParcel(
  trackingNumber: string,
  courierEmail: string,
): Promise<ParcelResponse> {
  const normalized = normalizeTrackingNumber(trackingNumber);
  const body: AssignCourierRequest = { deliveryAgentEmail: courierEmail.trim().toLowerCase() };
  return apiRequest<ParcelResponse>(`/api/admin/parcels/${encodeURIComponent(normalized)}/assignment`, {
    method: 'PUT',
    body,
  });
}

export function cancelParcelAdmin(trackingNumber: string): Promise<ParcelResponse> {
  const normalized = normalizeTrackingNumber(trackingNumber);
  return apiRequest<ParcelResponse>(`/api/admin/parcels/${encodeURIComponent(normalized)}/cancel`, {
    method: 'PATCH',
  });
}

export function createStaffAccount(
  payload: CreateStaffAccountRequest,
): Promise<StaffAccountResponse> {
  return apiRequest<StaffAccountResponse>('/api/auth/staff-users', {
    method: 'POST',
    body: {
      ...payload,
      email: payload.email.trim().toLowerCase(),
    },
  });
}
