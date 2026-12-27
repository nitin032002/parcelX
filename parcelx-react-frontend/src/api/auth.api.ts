import { apiRequest } from '../lib/api-client';
import type { AuthResponse, LoginRequest, LoginResponse, OtpChallengeResponse, RegisterRequest } from '../types/api';

export function loginRequest(payload: LoginRequest): Promise<LoginResponse> {
  return apiRequest<LoginResponse>('/api/auth/login', {
    method: 'POST',
    body: payload,
    skipAuth: true,
    skipUnauthorizedRedirect: true,
  });
}

export function adminLoginRequest(payload: LoginRequest): Promise<LoginResponse> {
  return apiRequest<LoginResponse>('/api/auth/admin/login', {
    method: 'POST',
    body: payload,
    skipAuth: true,
    skipUnauthorizedRedirect: true,
  });
}

export function registerRequest(payload: RegisterRequest): Promise<OtpChallengeResponse> {
  return apiRequest<OtpChallengeResponse>('/api/auth/register', {
    method: 'POST',
    body: payload,
    skipAuth: true,
    skipUnauthorizedRedirect: true,
  });
}

export function verifyOtpRequest(payload: { email: string; code: string }): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/api/auth/verify-otp', {
    method: 'POST',
    body: payload,
    skipAuth: true,
    skipUnauthorizedRedirect: true,
  });
}
