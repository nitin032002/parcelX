import { loadAuthSession } from './auth-storage';
import type { ApiErrorPayload } from '../types/api';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') ?? '';

export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors?: Record<string, string>;

  constructor(status: number, message: string, fieldErrors?: Record<string, string>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

function defaultMessageForStatus(status: number): string {
  switch (status) {
    case 400:
      return 'Please review the submitted details and try again.';
    case 401:
      return 'Invalid credentials or your session has expired.';
    case 403:
      return 'You do not have permission to perform this action.';
    case 404:
      return 'The requested resource could not be found.';
    case 409:
      return 'This action conflicts with the current state of the resource.';
    default:
      return status >= 500
        ? 'The server encountered an error. Please try again shortly.'
        : `Request failed with status ${status}.`;
  }
}

async function parseError(response: Response): Promise<ApiError> {
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    try {
      const payload = (await response.json()) as ApiErrorPayload;
      const message =
        payload.message?.trim() ||
        payload.detail?.trim() ||
        payload.error?.trim() ||
        defaultMessageForStatus(response.status);
      return new ApiError(response.status, message, payload.fieldErrors);
    } catch {
      return new ApiError(response.status, defaultMessageForStatus(response.status));
    }
  }

  return new ApiError(response.status, defaultMessageForStatus(response.status));
}

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  skipAuth?: boolean;
  skipUnauthorizedRedirect?: boolean;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, headers: customHeaders, skipAuth = false, skipUnauthorizedRedirect = false, ...rest } = options;

  const headers = new Headers(customHeaders);
  headers.set('Accept', 'application/json');

  if (body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (!skipAuth) {
    const session = loadAuthSession();
    if (session) {
      headers.set('Authorization', `Bearer ${session.accessToken}`);
    }
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      0,
      'Unable to reach the ParcelX server. Make sure the backend is running on port 1995.',
    );
  }

  if (!response.ok) {
    if (response.status === 401 && !skipUnauthorizedRedirect && !skipAuth) {
      unauthorizedHandler?.();
    }
    throw await parseError(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  return text ? (JSON.parse(text) as T) : (undefined as T);
}
