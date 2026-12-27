import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ApiError } from '../lib/api-client';
import { ROLE_HOME_PATH, VALIDATION_LIMITS } from '../lib/constants';
import { classNames, isValidEmail } from '../lib/formatters';

const POSTER =
  'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/5e018553-cb8a-420a-819f-fcdfa08e5df0.jpg';

export function RegisterPage() {
  const { session, register, verifyOtp } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpPending, setOtpPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  if (session) {
    return <Navigate to={ROLE_HOME_PATH[session.role]} replace />;
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const errors: Record<string, string> = {};

    if (!isValidEmail(email)) {
      errors.email = 'Enter a valid email address.';
    }
    if (otpPending && !/^\d{6}$/.test(otpCode)) {
      errors.otpCode = 'Enter the six-digit code sent to your email.';
    } else if (!otpPending && password.length < VALIDATION_LIMITS.passwordMin) {
      errors.password = `Password must be at least ${VALIDATION_LIMITS.passwordMin} characters.`;
    } else if (!otpPending && password.length > VALIDATION_LIMITS.passwordMax) {
      errors.password = `Password cannot exceed ${VALIDATION_LIMITS.passwordMax} characters.`;
    }
    if (!otpPending && confirmPassword !== password) {
      errors.confirmPassword = 'Passwords do not match.';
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
        showToast({ tone: 'success', title: 'Email verified', description: 'Your account is ready.' });
        navigate(ROLE_HOME_PATH[nextSession.role], { replace: true });
        return;
      }

      const challenge = await register({ email: email.trim(), password });
      setOtpPending(true);
      setOtpCode('');
      setPassword('');
      setConfirmPassword('');
      showToast({
        tone: 'success',
        title: 'Verify your email',
        description: `${challenge.message} (${challenge.email})`,
      });
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.fieldErrors) setFieldErrors(error.fieldErrors);
        setFormError(error.message);
      } else {
        setFormError('Unable to create your account right now. Please try again.');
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
            Ship With ParcelX
          </p>
          <h2
            className="text-4xl leading-[0.98] font-extrabold text-[#F7F5EF] uppercase xl:text-5xl"
            style={{
              fontFamily: "'Exo 2', system-ui, sans-serif",
              textShadow: '0 10px 28px rgba(0,0,0,0.45)',
            }}
          >
            One account.
            <br />
            Every parcel.
            <br />
            <span className="text-white/55">Zero guesswork.</span>
          </h2>
          <p className="text-sm leading-relaxed text-white/80">
            Create your customer workspace to generate tracking IDs, dispatch parcels, and monitor
            real-time status transitions in one place.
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
            New Customer
          </p>
          <h1
            className="mt-2 text-3xl leading-[1.02] font-extrabold tracking-tight text-[#141516] uppercase sm:text-4xl"
            style={{ fontFamily: "'Exo 2', system-ui, sans-serif" }}
          >
            {otpPending ? 'Verify Your Email' : 'Create Account'}
          </h1>
          <p className="mt-2.5 text-sm text-[#141516]/68">
            Book parcels and manage your shipments from one dashboard.
          </p>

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
                  htmlFor="reg-otp"
                  className="block text-[11px] font-bold tracking-[0.14em] text-[#141516]/75 uppercase"
                >
                  Email Verification Code
                </label>
                <input
                  id="reg-otp"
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
                  Back to registration details
                </button>
              </div>
            ) : (
              <>
            <div>
              <label
                htmlFor="reg-email"
                className="block text-[11px] font-bold tracking-[0.14em] text-[#141516]/75 uppercase"
              >
                Email Address
              </label>
              <input
                id="reg-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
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
                htmlFor="reg-password"
                className="block text-[11px] font-bold tracking-[0.14em] text-[#141516]/75 uppercase"
              >
                Password
              </label>
              <div className="relative mt-2">
                <input
                  id="reg-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="At least 12 characters"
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
              <p className="mt-1.5 text-xs text-[#141516]/55 tabular-nums">
                {password.length}/{VALIDATION_LIMITS.passwordMin} min characters (max{' '}
                {VALIDATION_LIMITS.passwordMax}).
              </p>
              {fieldErrors.password ? (
                <p className="mt-1 text-xs font-medium text-rose-700">{fieldErrors.password}</p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="reg-confirm"
                className="block text-[11px] font-bold tracking-[0.14em] text-[#141516]/75 uppercase"
              >
                Confirm Password
              </label>
              <input
                id="reg-confirm"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={classNames(
                  'mt-2 h-11 w-full rounded-none border-b bg-transparent px-0 text-sm text-[#141516] placeholder:text-[#141516]/38 focus:border-[#0a0b0c] focus:outline-none',
                  fieldErrors.confirmPassword ? 'border-rose-600' : 'border-[#141516]/25',
                )}
              />
              {fieldErrors.confirmPassword ? (
                <p className="mt-1.5 text-xs font-medium text-rose-700">
                  {fieldErrors.confirmPassword}
                </p>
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
                ? otpPending ? 'Verifying code...' : 'Sending code...'
                : otpPending ? 'Verify & Create Account' : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#141516]/70">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-[#141516] underline underline-offset-4">
              Sign in
            </Link>
          </p>

          <div className="mt-6 border-t border-[#141516]/16 pt-5 text-center text-xs leading-relaxed text-[#141516]/60">
            <p>
              Public signup creates a <strong>Customer</strong> account. Courier and Admin
              accounts are created by an Admin in <strong>Admin Console → Staff Accounts</strong>.
            </p>
            <div className="mt-2.5 flex items-center justify-center gap-4 font-bold text-[#141516]">
              <Link to="/courier/login" className="hover:underline">
                Courier Sign In
              </Link>
              <span className="text-[#141516]/25" aria-hidden="true">
                |
              </span>
              <Link to="/admin/login" className="hover:underline">
                Admin Sign In
              </Link>
            </div>
          </div>
        </div>

        <footer className="flex items-center justify-between border-t border-[#141516]/12 pt-4 text-xs text-[#141516]/50">
          <span>ParcelX Logistics</span>
          <span>Encrypted session</span>
        </footer>
      </main>
    </div>
  );
}
