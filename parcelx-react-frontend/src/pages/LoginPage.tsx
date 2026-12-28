import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Info, Package, ShieldCheck, Truck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ApiError } from '../lib/api-client';
import { ROLE_HOME_PATH, ROLE_LABEL } from '../lib/constants';
import { classNames, isValidEmail } from '../lib/formatters';
import type { UserRole } from '../types/api';

const POSTER =
  'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/5e018553-cb8a-420a-819f-fcdfa08e5df0.jpg';

interface LoginPageProps {
  defaultPortal?: UserRole;
}

interface PortalMeta {
  role: UserRole;
  label: string;
  heading: string;
  subtitle: string;
  placeholder: string;
  icon: typeof Package;
  note: string;
}

const PORTALS: readonly PortalMeta[] = [
  {
    role: 'CUSTOMER',
    label: 'Customer',
    heading: 'Customer Sign In',
    subtitle: 'Book parcels, manage shipments, and view delivery updates.',
    placeholder: 'you@example.com',
    icon: Package,
    note: 'Customer sign-in uses an email verification code. Admin and delivery-agent accounts sign in directly without an OTP.',
  },
  {
    role: 'COURIER',
    label: 'Delivery Agent',
    heading: 'Agent Portal Sign In',
    subtitle: 'View assigned deliveries and update parcel status step-by-step.',
    placeholder: 'agent@parcelx.com',
    icon: Truck,
    note: 'Delivery-agent accounts sign in directly without an email code and cannot self-register. Ask an Admin to create your account in Admin Console → Staff Accounts.',
  },
  {
    role: 'ADMIN',
    label: 'Admin',
    heading: 'Admin Console Sign In',
    subtitle: 'Oversee all parcels, assign couriers, and manage staff accounts.',
    placeholder: 'admin@parcelx.com',
    icon: ShieldCheck,
    note: 'Admin sign-in uses your password without an email code. Public Admin registration is disabled; sign in with the bootstrapped account, then create staff in Admin Console → Staff Accounts.',
  },
];

function parsePortalRole(raw: string | null | undefined): UserRole | null {
  if (!raw) return null;
  const upper = raw.toUpperCase();
  if (upper === 'CUSTOMER' || upper === 'COURIER' || upper === 'ADMIN') return upper;
  return null;
}

export function LoginPage({ defaultPortal = 'CUSTOMER' }: LoginPageProps) {
  const { session, login, loginAdmin, loginCourier, verifyOtp } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const resolvedInitialPortal = parsePortalRole(searchParams.get('role')) ?? defaultPortal;
  const [selectedPortal, setSelectedPortal] = useState<UserRole>(resolvedInitialPortal);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpPending, setOtpPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const fromQuery = parsePortalRole(searchParams.get('role'));
    setSelectedPortal(fromQuery ?? defaultPortal);
  }, [defaultPortal, searchParams]);

  if (session) {
    return <Navigate to={ROLE_HOME_PATH[session.role]} replace />;
  }

  const portal = PORTALS.find((item) => item.role === selectedPortal) ?? PORTALS[0];
  const from = (location.state as { from?: string } | null)?.from;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const errors: Record<string, string> = {};
    if (!isValidEmail(email)) {
      errors.email = 'Enter a valid email address.';
    }
    if (otpPending && !/^\d{6}$/.test(otpCode)) {
      errors.otpCode = 'Enter the six-digit code sent to your email.';
    } else if (!otpPending && !password) {
      errors.password = 'Enter your password.';
    }
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormError(null);
      return;
    }

    setFieldErrors({});
    setFormError(null);
    setIsSubmitting(true);

    try {
      if (otpPending) {
        const nextSession = await verifyOtp(email.trim(), otpCode);
        showToast({ tone: 'success', title: `Signed in as ${ROLE_LABEL[nextSession.role]}` });
        const isLoginRoute = ['/login', '/admin/login', '/courier/login', '/register'].includes(from ?? '');
        navigate(from && !isLoginRoute ? from : ROLE_HOME_PATH[nextSession.role], { replace: true });
        return;
      }

      const credentials = { email: email.trim(), password };
      const response =
        selectedPortal === 'ADMIN'
          ? await loginAdmin(credentials)
          : selectedPortal === 'COURIER'
            ? await loginCourier(credentials)
            : await login(credentials);
      if ('accessToken' in response) {
        showToast({ tone: 'success', title: `Signed in as ${ROLE_LABEL[response.role]}` });
        const isLoginRoute = ['/login', '/admin/login', '/courier/login', '/register'].includes(from ?? '');
        navigate(from && !isLoginRoute ? from : ROLE_HOME_PATH[response.role], { replace: true });
        return;
      }

      setOtpPending(true);
      setOtpCode('');
      setPassword('');
      showToast({
        tone: 'success',
        title: 'Check your email',
        description: `${response.message} (${response.email})`,
      });
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.fieldErrors) setFieldErrors(error.fieldErrors);
        setFormError(error.status === 401 ? 'Invalid email or password.' : error.message);
      } else {
        setFormError('Unable to sign in right now. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="grid min-h-screen grid-cols-1 bg-[#e2dedd] text-[#141516] lg:grid-cols-12"
      style={{ fontFamily: "'Public Sans', system-ui, sans-serif" }}
    >
      {/* Left dark editorial panel */}
      <aside className="relative hidden overflow-hidden bg-[#0a0b0c] lg:col-span-5 lg:flex lg:flex-col lg:justify-between lg:p-10">
        <img
          src={POSTER}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#0a0b0c]/75 via-[#0a0b0c]/45 to-[#0a0b0c]/90"
        />

        <div className="relative z-10 flex items-center justify-between">
          <Link
            to="/"
            className="text-lg font-extrabold tracking-tight text-[#F7F5EF] uppercase"
            style={{ fontFamily: "'Exo 2', system-ui, sans-serif" }}
          >
            ParcelX
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/30 px-3.5 py-1.5 text-xs font-bold text-[#F7F5EF] backdrop-blur-sm transition hover:bg-black/50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Home
          </Link>
        </div>

        <div className="relative z-10 max-w-md space-y-4">
          <p className="text-[11px] font-bold tracking-[0.28em] text-[#F7F5EF]/80 uppercase">
            Operations Access
          </p>
          <h2
            className="text-4xl leading-[0.98] font-extrabold text-[#F7F5EF] uppercase xl:text-5xl"
            style={{
              fontFamily: "'Exo 2', system-ui, sans-serif",
              textShadow: '0 10px 28px rgba(0,0,0,0.45)',
            }}
          >
            Every route.
            <br />
            Every scan.
            <br />
            <span className="text-white/55">One platform.</span>
          </h2>
          <p className="text-sm leading-relaxed text-white/80">
            Book consignments, monitor live hand-offs, and keep every delivery timeline on record
            from pickup to proof of delivery.
          </p>
        </div>
      </aside>

      {/* Right cloud-grey form panel */}
      <main className="flex flex-col justify-between px-6 py-8 sm:px-10 lg:col-span-7 lg:px-16 lg:py-12">
        <div className="flex items-center justify-between lg:hidden">
          <Link
            to="/"
            className="text-lg font-extrabold tracking-tight text-[#141516] uppercase"
            style={{ fontFamily: "'Exo 2', system-ui, sans-serif" }}
          >
            ParcelX
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#141516]/70 hover:text-[#141516]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </Link>
        </div>

        <div className="mx-auto my-auto w-full max-w-[440px] py-8">
          <p className="text-[11px] font-bold tracking-[0.26em] text-[#8f8b8a] uppercase">
            {portal.label} Access
          </p>
          <h1
            className="mt-2 text-3xl leading-[1.02] font-extrabold tracking-tight text-[#141516] uppercase sm:text-4xl"
            style={{ fontFamily: "'Exo 2', system-ui, sans-serif" }}
          >
            {portal.heading}
          </h1>
          <p className="mt-2.5 text-sm text-[#141516]/68">{portal.subtitle}</p>

          {/* Portal switcher */}
          {!otpPending && <div
            className="mt-6 grid grid-cols-3 gap-1 rounded-full border border-[#141516]/15 bg-[#F7F5EF]/70 p-1"
            role="tablist"
            aria-label="Sign-in portal"
          >
            {PORTALS.map((item) => {
              const Icon = item.icon;
              const isActive = item.role === selectedPortal;
              return (
                <button
                  key={item.role}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setSelectedPortal(item.role);
                    setFormError(null);
                  }}
                  className={classNames(
                    'flex cursor-pointer items-center justify-center gap-1.5 rounded-full px-2 py-2 text-xs font-bold transition-all',
                    isActive
                      ? 'bg-[#0a0b0c] text-[#F7F5EF]'
                      : 'text-[#141516]/65 hover:text-[#141516]',
                  )}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>}

          <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
            {formError ? (
              <div
                role="alert"
                className="border-l-2 border-rose-600 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-900"
              >
                {formError}
              </div>
            ) : null}

            {otpPending ? (
              <div>
                <label
                  htmlFor="login-otp"
                  className="block text-[11px] font-bold tracking-[0.14em] text-[#141516]/75 uppercase"
                >
                  Email Verification Code
                </label>
                <input
                  id="login-otp"
                  name="otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="6-digit code"
                  value={otpCode}
                  onChange={(event) => setOtpCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
                  autoFocus
                  className={classNames(
                    'mt-2 h-11 w-full rounded-none border-b bg-transparent px-0 text-sm tracking-[0.35em] text-[#141516] placeholder:tracking-normal placeholder:text-[#141516]/38 focus:border-[#0a0b0c] focus:outline-none',
                    fieldErrors.otpCode ? 'border-rose-600' : 'border-[#141516]/25',
                  )}
                />
                {fieldErrors.otpCode ? (
                  <p className="mt-1.5 text-xs font-medium text-rose-700">{fieldErrors.otpCode}</p>
                ) : null}
                <button
                  type="button"
                  onClick={() => {
                    setOtpPending(false);
                    setOtpCode('');
                    setFormError(null);
                  }}
                  className="mt-3 text-xs font-bold text-[#141516] underline underline-offset-4"
                >
                  Back to password sign-in
                </button>
              </div>
            ) : (
              <>
            <div>
              <label
                htmlFor="login-email"
                className="block text-[11px] font-bold tracking-[0.14em] text-[#141516]/75 uppercase"
              >
                Email Address
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder={portal.placeholder}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoFocus
                className={classNames(
                  'mt-2 h-11 w-full rounded-none border-b bg-transparent px-0 text-sm text-[#141516] placeholder:text-[#141516]/38 focus:border-[#0a0b0c] focus:outline-none',
                  fieldErrors.email ? 'border-rose-600' : 'border-[#141516]/25',
                )}
              />
              {fieldErrors.email ? (
                <p className="mt-1.5 text-xs font-medium text-rose-700">{fieldErrors.email}</p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-[11px] font-bold tracking-[0.14em] text-[#141516]/75 uppercase"
              >
                Password
              </label>
              <div className="relative mt-2">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={classNames(
                    'h-11 w-full rounded-none border-b bg-transparent pr-10 pl-0 text-sm text-[#141516] placeholder:text-[#141516]/38 focus:border-[#0a0b0c] focus:outline-none',
                    fieldErrors.password ? 'border-rose-600' : 'border-[#141516]/25',
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute top-1/2 right-0 -translate-y-1/2 rounded-full p-2 text-[#141516]/50 hover:text-[#141516]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {fieldErrors.password ? (
                <p className="mt-1.5 text-xs font-medium text-rose-700">{fieldErrors.password}</p>
              ) : null}
            </div>
              </>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-full bg-[#0a0b0c] px-6 text-sm font-bold tracking-[0.04em] text-[#F7F5EF] uppercase transition hover:bg-[#1f2124] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting
                ? otpPending ? 'Verifying code...' : selectedPortal === 'CUSTOMER' ? 'Sending code...' : 'Signing in...'
                : otpPending ? 'Verify & Continue' : `Continue to ${portal.label} Portal`}
            </button>
          </form>

          {!otpPending ? (
            <div className="mt-4 text-right">
              <Link to="/forgot-password" className="text-sm font-bold text-[#141516] underline underline-offset-4">
                Forgot password?
              </Link>
            </div>
          ) : null}

          <div className="mt-6 flex items-start gap-2.5 border-t border-[#141516]/16 pt-5 text-xs leading-relaxed text-[#141516]/65">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#8f8b8a]" />
            <p>{portal.note}</p>
          </div>

          <p className="mt-5 text-center text-sm text-[#141516]/70">
            {selectedPortal === 'CUSTOMER' ? 'New customer? ' : 'Need a customer account instead? '}
            <Link to="/register" className="font-bold text-[#141516] underline underline-offset-4">
              {selectedPortal === 'CUSTOMER' ? 'Create an account' : 'Register as Customer'}
            </Link>
          </p>
        </div>

        <footer className="flex items-center justify-between border-t border-[#141516]/12 pt-4 text-xs text-[#141516]/50">
          <span>ParcelX Logistics</span>
          <span>Encrypted session</span>
        </footer>
      </main>
    </div>
  );
}
