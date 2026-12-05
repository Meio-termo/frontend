import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { FormInput } from '../components/FormInput';
import { useAuth } from '../context/AuthContext';
import { validateEmail } from '../utils/validation';

interface LoginErrors {
  email?: string | null;
  password?: string | null;
}

export function LoginPage() {
  const { login, requestPasswordReset } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<LoginErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isForgotMode, setIsForgotMode] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const nextErrors: LoginErrors = {
      email: validateEmail(email),
      password: password ? null : 'Password is required.',
    };

    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) {
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await login({ email, password });
      navigate(user.role ? '/dashboard' : '/select-role', { replace: true });
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to sign in.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const emailError = validateEmail(email);
    setErrors({ email: emailError });
    if (emailError) return;

    setIsSubmitting(true);
    try {
      await requestPasswordReset(email);
      setResetSent(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to send reset link.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-cream px-4 py-12 sm:px-6">
      <div className="mx-auto w-full max-w-md">
        <Link
          to="/"
          className="mb-8 flex items-center justify-center gap-2.5"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-olive text-gold shadow-xs">
            <ShieldCheck className="h-5 w-5" strokeWidth={1.5} />
          </div>
          <span className="text-xl font-semibold tracking-tight text-ink">
            Meio-Termo
          </span>
        </Link>

        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-sm sm:p-8">
          {isForgotMode ? (
            <>
              <div className="mb-6">
                <h1 className="text-2xl font-semibold tracking-tight text-ink">
                  Reset your password
                </h1>
                <p className="mt-1.5 text-sm text-sage">
                  Enter your email and we&apos;ll send you a reset link.
                </p>
              </div>

              {resetSent ? (
                <div className="space-y-5">
                  <div className="flex items-start gap-3 rounded-xl border border-sage-light bg-cream p-4 text-sm text-ink">
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-olive"
                      strokeWidth={1.5}
                    />
                    <p>
                      If an account exists for{' '}
                      <span className="font-semibold text-olive">{email}</span>,
                      a password reset link has been sent.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsForgotMode(false);
                      setResetSent(false);
                    }}
                    className="w-full rounded-xl bg-olive px-4 py-3 text-sm font-semibold text-cream transition-colors hover:bg-olive-secondary"
                  >
                    Back to log in
                  </button>
                </div>
              ) : (
                <form onSubmit={handleForgotSubmit} noValidate className="space-y-4">
                  {submitError && (
                    <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                      {submitError}
                    </div>
                  )}

                  <FormInput
                    id="reset-email"
                    label="Email address"
                    type="email"
                    autoComplete="email"
                    placeholder="alex@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    error={errors.email}
                  />

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full rounded-xl bg-olive px-4 py-3 text-sm font-semibold text-cream shadow-xs transition-colors hover:bg-olive-secondary disabled:opacity-60"
                  >
                    {isSubmitting ? 'Sending...' : 'Send reset link'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsForgotMode(false);
                      setErrors({});
                      setSubmitError(null);
                    }}
                    className="w-full rounded-xl border border-beige bg-cream px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-sage-light"
                  >
                    Cancel
                  </button>
                </form>
              )}
            </>
          ) : (
            <>
              <div className="mb-6">
                <h1 className="text-2xl font-semibold tracking-tight text-ink">
                  Welcome back
                </h1>
                <p className="mt-1.5 text-sm text-sage">
                  Log in to access your Meio-Termo workspace.
                </p>
              </div>

              {submitError && (
                <div className="mb-5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {submitError}
                </div>
              )}

              <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
                <FormInput
                  id="login-email"
                  label="Email address"
                  type="email"
                  autoComplete="email"
                  placeholder="alex@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  error={errors.email}
                />

                <FormInput
                  id="login-password"
                  label="Password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  error={errors.password}
                  rightAction={
                    <button
                      type="button"
                      onClick={() => {
                        setIsForgotMode(true);
                        setErrors({});
                        setSubmitError(null);
                      }}
                      className="text-xs font-medium text-olive hover:text-olive-secondary"
                    >
                      Forgot password?
                    </button>
                  }
                />

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-olive px-4 py-3 text-sm font-semibold text-cream shadow-xs transition-colors hover:bg-olive-secondary disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span>{isSubmitting ? 'Signing in...' : 'Log in'}</span>
                  {!isSubmitting && <ArrowRight className="h-4 w-4" strokeWidth={1.5} />}
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-sage">
                Don&apos;t have an account?{' '}
                <Link
                  to="/signup"
                  className="font-semibold text-olive hover:text-olive-secondary"
                >
                  Sign up
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
