import { describe, expect, it } from 'vitest';
import {
  buildSessionFromAuth,
  clearAuthSession,
  loadAuthSession,
  saveAuthSession,
} from '../lib/auth-storage';

function makeToken(payload: object): string {
  const header = btoa(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
  const body = btoa(JSON.stringify(payload))
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
  return `${header}.${body}.signature`;
}

describe('auth-storage', () => {
  it('extracts sub and exp from JWT claims', () => {
    const expSeconds = Math.floor(Date.now() / 1000) + 3600;
    const token = makeToken({ sub: 'alice@example.com', exp: expSeconds });

    const session = buildSessionFromAuth(token, 3600, 'CUSTOMER', 'fallback@example.com');
    expect(session.email).toBe('alice@example.com');
    expect(session.role).toBe('CUSTOMER');
    expect(session.expiresAtMs).toBe(expSeconds * 1000);
  });

  it('persists sessions per tab and evicts expired ones', () => {
    const now = 1_700_000_000_000;
    const valid = {
      accessToken: 'abc.def.ghi',
      email: 'courier@example.com',
      role: 'COURIER' as const,
      expiresAtMs: now + 60_000,
    };

    saveAuthSession(valid);
    expect(sessionStorage.getItem('parcelx.auth')).toBe(JSON.stringify(valid));
    expect(localStorage.getItem('parcelx.auth')).toBeNull();
    expect(loadAuthSession(now)).toEqual(valid);
    expect(loadAuthSession(now + 120_000)).toBeNull();
    expect(sessionStorage.getItem('parcelx.auth')).toBeNull();
  });

  it('safely handles corrupt JSON in storage', () => {
    sessionStorage.setItem('parcelx.auth', '{invalid-json');
    expect(loadAuthSession()).toBeNull();
    clearAuthSession();
    expect(loadAuthSession()).toBeNull();
  });

  it('does not restore a legacy session from shared local storage', () => {
    localStorage.setItem('parcelx.auth', JSON.stringify({
      accessToken: 'abc.def.ghi',
      email: 'shared@example.com',
      role: 'CUSTOMER',
      expiresAtMs: Date.now() + 60_000,
    }));

    expect(loadAuthSession()).toBeNull();
    expect(localStorage.getItem('parcelx.auth')).toBeNull();
  });
});
