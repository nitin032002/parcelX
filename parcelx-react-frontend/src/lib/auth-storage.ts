import type { AuthSession, UserRole } from '../types/api';

const STORAGE_KEY = 'parcelx.auth';
const VALID_ROLES: ReadonlySet<string> = new Set<UserRole>(['CUSTOMER', 'COURIER', 'ADMIN']);

interface JwtPayload {
  sub?: unknown;
  exp?: unknown;
  roles?: unknown;
}

function decodeBase64Url(segment: string): string {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
  return atob(padded);
}

export function decodeJwtPayload(token: string): JwtPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const raw = decodeBase64Url(parts[1]);
    return JSON.parse(raw) as JwtPayload;
  } catch {
    return null;
  }
}

export function buildSessionFromAuth(
  accessToken: string,
  expiresInSeconds: number,
  role: UserRole,
  fallbackEmail: string,
): AuthSession {
  const payload = decodeJwtPayload(accessToken);
  const sub = typeof payload?.sub === 'string' && payload.sub.trim() ? payload.sub : fallbackEmail;
  const expMs =
    typeof payload?.exp === 'number' && Number.isFinite(payload.exp)
      ? payload.exp * 1000
      : Date.now() + expiresInSeconds * 1000;

  return {
    accessToken,
    email: sub.trim().toLowerCase(),
    role,
    expiresAtMs: expMs,
  };
}

export function isSessionExpired(session: AuthSession, nowMs: number = Date.now()): boolean {
  return session.expiresAtMs <= nowMs;
}

function clearLegacyAuthSession(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore unavailable browser storage.
  }
}

export function loadAuthSession(nowMs: number = Date.now()): AuthSession | null {
  try {
    clearLegacyAuthSession();
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<AuthSession>;
    if (
      typeof parsed.accessToken !== 'string' ||
      !parsed.accessToken ||
      typeof parsed.email !== 'string' ||
      !parsed.email ||
      typeof parsed.role !== 'string' ||
      !VALID_ROLES.has(parsed.role) ||
      typeof parsed.expiresAtMs !== 'number' ||
      !Number.isFinite(parsed.expiresAtMs)
    ) {
      clearAuthSession();
      return null;
    }

    const session: AuthSession = {
      accessToken: parsed.accessToken,
      email: parsed.email,
      role: parsed.role as UserRole,
      expiresAtMs: parsed.expiresAtMs,
    };

    if (isSessionExpired(session, nowMs)) {
      clearAuthSession();
      return null;
    }

    return session;
  } catch {
    clearAuthSession();
    return null;
  }
}

export function saveAuthSession(session: AuthSession): void {
  clearLegacyAuthSession();
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

export function clearAuthSession(): void {
  sessionStorage.removeItem(STORAGE_KEY);
  clearLegacyAuthSession();
}
