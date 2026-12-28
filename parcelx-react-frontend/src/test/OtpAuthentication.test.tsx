import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';

const authMocks = vi.hoisted(() => ({
  login: vi.fn(),
  loginAdmin: vi.fn(),
  loginCourier: vi.fn(),
  register: vi.fn(),
  verifyOtp: vi.fn(),
  showToast: vi.fn(),
}));

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ ...authMocks, session: null }),
}));

vi.mock('../context/ToastContext', () => ({
  useToast: () => ({ showToast: authMocks.showToast }),
}));

function renderAuthPage(path: '/login' | '/register', page: React.ReactNode, initialEntry: string = path) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path={path} element={page} />
        <Route path="/dashboard" element={<div>Customer dashboard</div>} />
        <Route path="/admin" element={<div>Admin dashboard</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('OTP authentication pages', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    authMocks.login.mockResolvedValue({
      email: 'customer@example.com',
      message: 'A verification code has been sent to your email address.',
      expiresInSeconds: 300,
    });
    authMocks.loginAdmin.mockResolvedValue({
      email: 'admin@example.com',
      message: 'A verification code has been sent to your email address.',
      expiresInSeconds: 300,
    });
    authMocks.register.mockResolvedValue({
      email: 'new-customer@example.com',
      message: 'A verification code has been sent to your email address.',
      expiresInSeconds: 300,
    });
    authMocks.verifyOtp.mockResolvedValue({
      accessToken: 'header.payload.signature',
      email: 'customer@example.com',
      role: 'CUSTOMER',
      expiresAtMs: Date.now() + 60_000,
    });
  });

  it('requires a code after login before navigating to the dashboard', async () => {
    const user = userEvent.setup();
    renderAuthPage('/login', <LoginPage />);

    await user.type(screen.getByLabelText('Email Address'), 'customer@example.com');
    await user.type(screen.getByLabelText('Password'), 'customer-password');
    await user.click(screen.getByRole('button', { name: 'Continue to Customer Portal' }));

    expect(authMocks.login).toHaveBeenCalledWith({
      email: 'customer@example.com',
      password: 'customer-password',
    });
    expect(screen.getByLabelText('Email Verification Code')).toBeInTheDocument();
    expect(screen.queryByText('Customer dashboard')).not.toBeInTheDocument();

    await user.type(screen.getByLabelText('Email Verification Code'), '123456');
    await user.click(screen.getByRole('button', { name: 'Verify & Continue' }));

    expect(authMocks.verifyOtp).toHaveBeenCalledWith('customer@example.com', '123456');
    expect(await screen.findByText('Customer dashboard')).toBeInTheDocument();
  });

  it('signs the admin in immediately without showing an OTP prompt', async () => {
    const user = userEvent.setup();
    authMocks.loginAdmin.mockResolvedValue({
      accessToken: 'header.payload.signature',
      email: 'admin@example.com',
      role: 'ADMIN',
      expiresAtMs: Date.now() + 60_000,
    });
    renderAuthPage('/login', <LoginPage />, '/login?role=ADMIN');

    await user.type(screen.getByLabelText('Email Address'), 'admin@example.com');
    await user.type(screen.getByLabelText('Password'), 'admin-password');
    await user.click(screen.getByRole('button', { name: 'Continue to Admin Portal' }));

    expect(await screen.findByText('Admin dashboard')).toBeInTheDocument();
    expect(screen.queryByLabelText('Email Verification Code')).not.toBeInTheDocument();
  });

  it('registers a customer, then verifies the email before routing', async () => {
    const user = userEvent.setup();
    renderAuthPage('/register', <RegisterPage />);

    await user.type(screen.getByLabelText('Email Address'), 'new-customer@example.com');
    await user.type(screen.getByLabelText('Password'), 'customer-password-123');
    await user.type(screen.getByLabelText('Confirm Password'), 'customer-password-123');
    await user.click(screen.getByRole('button', { name: 'Create Account' }));

    expect(authMocks.register).toHaveBeenCalledWith({
      email: 'new-customer@example.com',
      password: 'customer-password-123',
    });
    expect(screen.getByLabelText('Email Verification Code')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Email Verification Code'), '654321');
    await user.click(screen.getByRole('button', { name: 'Verify & Create Account' }));

    expect(authMocks.verifyOtp).toHaveBeenCalledWith('new-customer@example.com', '654321');
    expect(await screen.findByText('Customer dashboard')).toBeInTheDocument();
  });
});