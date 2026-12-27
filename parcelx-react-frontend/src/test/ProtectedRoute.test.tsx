import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ProtectedRoute } from '../components/layout/ProtectedRoute';
import { AuthProvider } from '../context/AuthContext';
import { saveAuthSession } from '../lib/auth-storage';

function renderWithAuth(allowedRoles: Array<'CUSTOMER' | 'COURIER' | 'ADMIN'>) {
  const client = new QueryClient();
  return render(
    <QueryClientProvider client={client}>
      <AuthProvider>
        <MemoryRouter initialEntries={['/protected']}>
          <Routes>
            <Route element={<ProtectedRoute allowedRoles={allowedRoles} />}>
              <Route path="/protected" element={<div>Secret Workspace</div>} />
            </Route>
            <Route path="/login" element={<div>Login Page</div>} />
            <Route path="/unauthorized" element={<div>Unauthorized Page</div>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>,
  );
}

describe('ProtectedRoute', () => {
  it('redirects unauthenticated users to login', () => {
    renderWithAuth(['CUSTOMER']);
    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  it('redirects mismatched roles to unauthorized', () => {
    saveAuthSession({
      accessToken: 'a.b.c',
      email: 'cust@example.com',
      role: 'CUSTOMER',
      expiresAtMs: Date.now() + 60_000,
    });
    renderWithAuth(['ADMIN']);
    expect(screen.getByText('Unauthorized Page')).toBeInTheDocument();
  });

  it('renders child route when role is allowed', () => {
    saveAuthSession({
      accessToken: 'a.b.c',
      email: 'admin@example.com',
      role: 'ADMIN',
      expiresAtMs: Date.now() + 60_000,
    });
    renderWithAuth(['ADMIN']);
    expect(screen.getByText('Secret Workspace')).toBeInTheDocument();
  });
});
