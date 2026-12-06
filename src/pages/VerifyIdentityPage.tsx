import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, FileUp, ShieldCheck } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';

export function VerifyIdentityPage() {
  const { user, verifyIdentity } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo =
    (location.state as { from?: string } | null)?.from ?? '/dashboard';

  const [cpf, setCpf] = useState('');
  const [selfieName, setSelfieName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSelfieChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setSelfieName(file.name);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const digits = cpf.replace(/\D/g, '');
    if (digits.length !== 11) {
      setError('Please enter a valid 11-digit CPF (demo format).');
      return;
    }
    if (!selfieName) {
      setError('Please upload a selfie image for simulated verification.');
      return;
    }

    setIsSubmitting(true);
    try {
      await verifyIdentity();
      navigate(returnTo, { replace: true });
    } catch {
      setError('Unable to complete simulated verification.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-xl space-y-6">
        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs sm:p-8">
          <div className="mb-6 flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-olive text-gold">
              <ShieldCheck className="h-5 w-5" strokeWidth={1.5} />
            </div>
            <div>
              <span className="text-xs font-medium tracking-widest text-olive uppercase">
                Simulated KYC Verification (Demo)
              </span>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
                Verify your identity once
              </h1>
              <p className="mt-1 text-sm text-sage">
                Required before your first listing or bid. This is a simulated
                demo flow—no real KYC provider is called.
              </p>
            </div>
          </div>

          {user?.isVerified ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3 rounded-xl border border-sage-light bg-cream p-4 text-sm text-ink">
                <CheckCircle2 className="h-5 w-5 text-olive" strokeWidth={1.5} />
                <span>Your account is already verified (Demo).</span>
              </div>
              <button
                type="button"
                onClick={() => navigate(returnTo, { replace: true })}
                className="w-full rounded-xl bg-olive px-5 py-3 text-sm font-semibold text-cream hover:bg-olive-secondary"
              >
                Continue
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-ink">
                  CPF (11 digits)
                </label>
                <input
                  type="text"
                  value={cpf}
                  onChange={(e) => setCpf(e.target.value)}
                  placeholder="000.000.000-00"
                  className="mt-1.5 w-full rounded-xl border border-beige bg-cream px-3.5 py-2.5 text-sm text-ink placeholder:text-sage/70 focus:border-olive focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-ink">
                  Selfie Verification
                </label>
                <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-beige bg-cream px-4 py-6 text-xs font-medium text-olive hover:border-sage-light">
                  <FileUp className="h-4 w-4" strokeWidth={1.5} />
                  <span>{selfieName ?? 'Upload selfie photo (Demo)'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleSelfieChange}
                    className="hidden"
                  />
                </label>
              </div>

              {error && (
                <p className="text-xs font-medium text-rose-600">{error}</p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-xl bg-olive px-5 py-3 text-sm font-semibold text-cream shadow-xs hover:bg-olive-secondary disabled:opacity-60"
              >
                {isSubmitting
                  ? 'Verifying (Demo)...'
                  : 'Complete Simulated Verification'}
              </button>
            </form>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
