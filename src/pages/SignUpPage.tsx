import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { FormInput } from '../components/FormInput';
import { useAuth } from '../context/AuthContext';
import {
  validateConfirmPassword,
  validateEmail,
  validateName,
  validatePassword,
} from '../utils/validation';

interface FormErrors {
  name?: string | null;
  email?: string | null;
  password?: string | null;
  confirmPassword?: string | null;
}

export function SignUpPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const nextErrors: FormErrors = {
      name: validateName(name),
      email: validateEmail(email),
      password: validatePassword(password),
      confirmPassword: validateConfirmPassword(password, confirmPassword),
    };

    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) {
      return;
    }

    setIsSubmitting(true);
    try {
      await signUp({ name, email, password });
      navigate('/select-role', { replace: true });
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to create account.'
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
          <div className="mb-6">
            <h1 className="text-2xl font-semibold tracking-tight text-ink">
              Create your account
            </h1>
            <p className="mt-1.5 text-sm text-sage">
              Start onboarding to Meio-Termo in under a minute.
            </p>
          </div>

          {submitError && (
            <div className="mb-5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {submitError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <FormInput
              id="signup-name"
              label="Full name"
              type="text"
              autoComplete="name"
              placeholder="Alex Rivera"
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={errors.name}
            />

            <FormInput
              id="signup-email"
              label="Email address"
              type="email"
              autoComplete="email"
              placeholder="alex@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
            />

            <FormInput
              id="signup-password"
              label="Password"
              type="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
            />

            <FormInput
              id="signup-confirm-password"
              label="Confirm password"
              type="password"
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={errors.confirmPassword}
            />

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-olive px-4 py-3 text-sm font-semibold text-cream shadow-xs transition-colors hover:bg-olive-secondary disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>{isSubmitting ? 'Creating account...' : 'Create account'}</span>
              {!isSubmitting && <ArrowRight className="h-4 w-4" strokeWidth={1.5} />}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-sage">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-olive hover:text-olive-secondary"
            >
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
