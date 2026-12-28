import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  adminLoginRequest,
  courierLoginRequest,
  loginRequest,
  registerRequest,
  verifyOtpRequest,
} from '../api/auth.api';
import {
  buildSessionFromAuth,
  clearAuthSession,
  isSessionExpired,
  loadAuthSession,
  saveAuthSession,
} from '../lib/auth-storage';
import { setUnauthorizedHandler } from '../lib/api-client';
import type {
  AuthResponse,
  AuthSession,
  LoginRequest,
  LoginResponse,
  OtpChallengeResponse,
  RegisterRequest,
  UserRole,
} from '../types/api';

interface AuthContextValue {
  session: AuthSession | null;
  isAuthenticated: boolean;
  login: (payload: LoginRequest) => Promise<AuthSession | OtpChallengeResponse>;
  loginAdmin: (payload: LoginRequest) => Promise<AuthSession | OtpChallengeResponse>;
  loginCourier: (payload: LoginRequest) => Promise<AuthSession>;
  register: (payload: RegisterRequest) => Promise<OtpChallengeResponse>;
  verifyOtp: (email: string, code: string) => Promise<AuthSession>;
  logout: () => void;
  hasRole: (...roles: UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<AuthSession | null>(() => loadAuthSession());

  const logout = useCallback(() => {
    clearAuthSession();
    setSession(null);
    queryClient.clear();
  }, [queryClient]);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      logout();
    });
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  useEffect(() => {
    if (!session) return;
    if (isSessionExpired(session)) {
      logout();
      return;
    }

    const remainingMs = session.expiresAtMs - Date.now();
    // Clamp timer delay to max signed 32-bit int to avoid immediate overflow firing
    const timeoutMs = Math.min(Math.max(remainingMs, 0), 2_147_483_647);
    const timerId = window.setTimeout(() => {
      logout();
    }, timeoutMs);

    return () => window.clearTimeout(timerId);
  }, [session, logout]);

  const persistAuth = useCallback(
    (token: string, expiresInSeconds: number, role: UserRole, email: string): AuthSession => {
      const appRole = role === 'DELIVERY_AGENT' ? 'COURIER' : role;
      const next = buildSessionFromAuth(token, expiresInSeconds, appRole, email);
      saveAuthSession(next);
      queryClient.clear();
      setSession(next);
      return next;
    },
    [queryClient],
  );

  const login = useCallback(async (payload: LoginRequest): Promise<AuthSession | OtpChallengeResponse> => {
    const response: LoginResponse = await loginRequest(payload);
    if ('accessToken' in response) {
      return persistAuth(response.accessToken, response.expiresInSeconds, response.role, payload.email);
    }
    return response;
  }, [persistAuth]);

  const loginAdmin = useCallback(async (payload: LoginRequest): Promise<AuthSession | OtpChallengeResponse> => {
    const response: LoginResponse = await adminLoginRequest(payload);
    if ('accessToken' in response) {
      return persistAuth(response.accessToken, response.expiresInSeconds, response.role, payload.email);
    }
    return response;
  }, [persistAuth]);

  const loginCourier = useCallback(async (payload: LoginRequest): Promise<AuthSession> => {
    const response: LoginResponse = await courierLoginRequest(payload);
    if (!('accessToken' in response)) {
      throw new Error('Delivery-agent login did not return an authenticated session.');
    }
    return persistAuth(response.accessToken, response.expiresInSeconds, response.role, payload.email);
  }, [persistAuth]);

  const register = useCallback(
    (payload: RegisterRequest): Promise<OtpChallengeResponse> => registerRequest(payload),
    [],
  );

  const verifyOtp = useCallback(
    async (email: string, code: string): Promise<AuthSession> => {
      const res: AuthResponse = await verifyOtpRequest({ email, code });
      return persistAuth(res.accessToken, res.expiresInSeconds, res.role, email);
    },
    [persistAuth],
  );

  const hasRole = useCallback(
    (...roles: UserRole[]) => (session ? roles.includes(session.role) : false),
    [session],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isAuthenticated: Boolean(session),
      login,
      loginAdmin,
      loginCourier,
      register,
      verifyOtp,
      logout,
      hasRole,
    }),
    [session, login, loginAdmin, loginCourier, register, verifyOtp, logout, hasRole],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
