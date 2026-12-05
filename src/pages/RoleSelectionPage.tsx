import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Check,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types/auth';

const ROLES: {
  id: UserRole;
  title: string;
  subtitle: string;
  description: string;
  icon: typeof ShoppingBag;
}[] = [
  {
    id: 'buyer',
    title: 'Buyer',
    subtitle: 'Purchasing & Funding',
    description:
      'Initiate structured purchases, review milestones, and authorize releases once terms are met.',
    icon: ShoppingBag,
  },
  {
    id: 'seller',
    title: 'Seller',
    subtitle: 'Delivering & Settling',
    description:
      'Receive verified purchase commitments, deliver against agreed milestones, and settle funds.',
    icon: Building2,
  },
];

export function RoleSelectionPage() {
  const { user, selectRole } = useAuth();
  const navigate = useNavigate();

  const [selected, setSelected] = useState<UserRole | null>(user?.role ?? null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleContinue = async () => {
    if (!selected) {
      setError('Please select a role to continue.');
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      await selectRole(selected);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save your role.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-cream px-4 py-12 sm:px-6">
      <div className="mx-auto w-full max-w-2xl">
        <div className="mb-8 flex items-center justify-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-olive text-gold shadow-xs">
            <ShieldCheck className="h-5 w-5" strokeWidth={1.5} />
          </div>
          <span className="text-xl font-semibold tracking-tight text-ink">
            Meio-Termo
          </span>
        </div>

        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-sm sm:p-8">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-semibold tracking-tight text-ink">
              Choose your role
            </h1>
            <p className="mt-1.5 text-sm text-sage">
              Welcome{user?.name ? `, ${user.name}` : ''}. How will you use
              Meio-Termo?
            </p>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            {ROLES.map((role) => {
              const Icon = role.icon;
              const isSelected = selected === role.id;

              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => {
                    setSelected(role.id);
                    setError(null);
                  }}
                  className={`relative flex flex-col items-start rounded-2xl border p-5 text-left transition-all ${
                    isSelected
                      ? 'border-olive bg-cream ring-2 ring-olive/20'
                      : 'border-beige bg-cream/60 hover:border-sage-light hover:bg-cream'
                  }`}
                >
                  <div className="mb-4 flex w-full items-center justify-between">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                        isSelected
                          ? 'bg-olive text-gold'
                          : 'bg-ivory text-olive'
                      }`}
                    >
                      <Icon className="h-5 w-5" strokeWidth={1.5} />
                    </div>
                    {isSelected && (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-olive text-gold">
                        <Check className="h-3.5 w-3.5" strokeWidth={2} />
                      </span>
                    )}
                  </div>

                  <span className="text-xs font-medium tracking-widest text-olive uppercase">
                    {role.subtitle}
                  </span>
                  <h2 className="mt-1 text-lg font-semibold text-ink">
                    {role.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-sage">
                    {role.description}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={handleContinue}
              disabled={!selected || isSubmitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-olive px-6 py-3 text-sm font-semibold text-cream shadow-xs transition-colors hover:bg-olive-secondary disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              <span>{isSubmitting ? 'Saving...' : 'Continue to dashboard'}</span>
              {!isSubmitting && <ArrowRight className="h-4 w-4" strokeWidth={1.5} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
