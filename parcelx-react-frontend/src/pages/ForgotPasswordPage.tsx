import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, KeyRound } from 'lucide-react';
import { forgotPasswordRequest, resetPasswordRequest } from '../api/auth.api';
import { ApiError } from '../lib/api-client';
import { isValidEmail } from '../lib/formatters';

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setMessage(null);
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    if (codeSent && (!/^\d{6}$/.test(code) || password.length < 12 || password !== confirmPassword)) {
      setError(password !== confirmPassword
        ? 'Passwords do not match.'
        : password.length < 12
          ? 'Password must contain at least 12 characters.'
          : 'Enter the six-digit reset code.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (codeSent) {
        await resetPasswordRequest(email.trim(), code, password);
        setMessage('Password reset successfully. Redirecting to sign in...');
        window.setTimeout(() => navigate('/login', { replace: true }), 1200);
      } else {
        const response = await forgotPasswordRequest(email.trim());
        setCodeSent(true);
        setMessage(response.message);
      }
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Unable to process password reset.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="mx-auto min-h-screen max-w-md px-6 py-16">
      <Link to="/login" className="inline-flex items-center gap-2 text-sm font-bold">
        <ArrowLeft className="h-4 w-4" /> Back to sign in
      </Link>
      <div className="mt-10 rounded-[2rem] border border-[#141516]/15 bg-white p-8">
        <KeyRound className="h-8 w-8" />
        <h1 className="mt-5 text-3xl font-black">Reset password</h1>
        <p className="mt-2 text-sm text-[#141516]/65">
          {codeSent ? 'Enter the code sent to your email and choose a new password.' : 'Enter your account email to receive a reset code.'}
        </p>
        <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
          <label className="block">
            <span className="text-xs font-bold uppercase">Email</span>
            <input className="mt-2 h-11 w-full border-b" type="email" value={email} disabled={codeSent}
              onChange={(event) => setEmail(event.target.value)} />
          </label>
          {codeSent ? (
            <>
              <label className="block">
                <span className="text-xs font-bold uppercase">6-digit code</span>
                <input className="mt-2 h-11 w-full border-b" inputMode="numeric" value={code}
                  onChange={(event) => setCode(event.target.value)} />
              </label>
              <label className="block">
                <span className="text-xs font-bold uppercase">New password</span>
                <input className="mt-2 h-11 w-full border-b" type="password" value={password}
                  onChange={(event) => setPassword(event.target.value)} />
              </label>
              <label className="block">
                <span className="text-xs font-bold uppercase">Confirm password</span>
                <input className="mt-2 h-11 w-full border-b" type="password" value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)} />
              </label>
            </>
          ) : null}
          {error ? <p className="text-sm font-medium text-rose-700">{error}</p> : null}
          {message ? <p className="text-sm font-medium text-emerald-700">{message}</p> : null}
          <button disabled={isSubmitting} className="h-12 w-full rounded-full bg-[#0a0b0c] text-sm font-bold text-white">
            {isSubmitting ? 'Please wait...' : codeSent ? 'Reset password' : 'Send reset code'}
          </button>
        </form>
      </div>
    </main>
  );
}
