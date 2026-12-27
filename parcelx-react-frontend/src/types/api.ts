export type UserRole = 'CUSTOMER' | 'COURIER' | 'DELIVERY_AGENT' | 'ADMIN';

export type ParcelStatus =
  | 'BOOKED'
  | 'PICKED_UP'
  | 'IN_TRANSIT'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'DELIVERY_FAILED'
  | 'CANCELLED';

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  expiresInSeconds: number;
  role: UserRole;
}

export interface RegisterResponse {
  email: string;
  role: 'CUSTOMER';
}

export interface OtpChallengeResponse {
  email: string;
  message: string;
  expiresInSeconds: number;
}

export type LoginResponse = AuthResponse | OtpChallengeResponse;

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
}

export interface CreateStaffAccountRequest {
  email: string;
  password: string;
  role: Extract<UserRole, 'COURIER' | 'DELIVERY_AGENT' | 'ADMIN'>;
}

export interface StaffAccountResponse {
  email: string;
  role: UserRole;
}

export interface CreateParcelRequest {
  senderName: string;
  senderPhone: string;
  recipientName: string;
  recipientPhone: string;
  pickupAddress: string;
  deliveryAddress: string;
  weightKg: number;
  description: string;
}

export interface AssignCourierRequest {
  deliveryAgentEmail: string;
}

export interface UpdateParcelStatusRequest {
  status: ParcelStatus;
  note?: string;
}

export interface ParcelResponse {
  trackingNumber: string;
  senderName: string;
  senderPhone: string;
  recipientName: string;
  recipientPhone: string;
  pickupAddress: string;
  deliveryAddress: string;
  weightKg: number;
  description: string | null;
  status: ParcelStatus;
  createdAt: string;
  updatedAt: string;
  customerEmail: string | null;
  assignedCourierEmail: string | null;
  statusHistory: ParcelStatusEventResponse[];
  assignmentHistory: ParcelAssignmentEventResponse[];
}

export interface ParcelStatusEventResponse {
  status: ParcelStatus;
  changedAt: string;
  actorRole: UserRole | null;
  note: string | null;
}

export interface ParcelAssignmentEventResponse {
  deliveryAgentEmail: string;
  assignedByEmail: string | null;
  assignedAt: string;
}

export interface ParcelTrackingResponse {
  trackingNumber: string;
  status: ParcelStatus;
  createdAt: string;
  updatedAt: string;
  senderName: string;
  senderPhone: string;
  recipientName: string;
  recipientPhone: string;
  pickupAddress: string;
  deliveryAddress: string;
  weightKg: number;
  description: string | null;
  customerEmail: string | null;
  assignedCourierEmail: string | null;
  statusHistory: ParcelStatusEventResponse[];
  assignmentHistory: ParcelAssignmentEventResponse[];
}

export interface ApiErrorPayload {
  timestamp?: string;
  status?: number;
  error?: string;
  message?: string;
  detail?: string;
  fieldErrors?: Record<string, string>;
}

export interface AuthSession {
  accessToken: string;
  email: string;
  role: UserRole;
  expiresAtMs: number;
}
