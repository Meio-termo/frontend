import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Handshake,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: ShieldCheck,
    title: 'Verified Counterparties',
    description:
      'Clear buyer and seller roles with structured onboarding before any transaction begins.',
  },
  {
    icon: Handshake,
    title: 'Neutral Middle Ground',
    description:
      'Built for transparent, milestone-based agreements where both sides stay aligned.',
  },
  {
    icon: Lock,
    title: 'Institutional-Grade Clarity',
    description:
      'A calm, auditable workspace designed for high-trust commercial settlements.',
  },
];

export function LandingPage() {
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Navbar />

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-6 sm:pt-16 sm:pb-20">
          <div className="rounded-3xl border border-beige bg-ivory px-6 py-16 shadow-sm sm:px-12 sm:py-24">
            <div className="mx-auto max-w-3xl text-center">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-sage-light/60 bg-cream px-3.5 py-1.5 text-xs font-medium tracking-widest text-olive uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                Trusted Digital Escrow &amp; Settlement
              </div>

              <h1 className="text-4xl font-semibold tracking-tight text-ink sm:text-5xl lg:text-6xl">
                Meet in the middle with{' '}
                <span className="text-olive">confidence.</span>
              </h1>

              <p className="mt-6 text-base leading-relaxed text-sage sm:text-lg">
                Meio-Termo gives buyers and sellers a structured, neutral
                workspace to onboard, align on terms, and prepare for secure
                settlements.
              </p>

              <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
                {isAuthenticated ? (
                  <Link
                    to={user?.role ? '/dashboard' : '/select-role'}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-olive px-6 py-3.5 text-sm font-semibold text-cream shadow-xs transition-colors hover:bg-olive-secondary sm:w-auto"
                  >
                    <span>Continue to workspace</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/signup"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-olive px-6 py-3.5 text-sm font-semibold text-cream shadow-xs transition-colors hover:bg-olive-secondary sm:w-auto"
                    >
                      <span>Create free account</span>
                      <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                    </Link>
                    <Link
                      to="/login"
                      className="inline-flex w-full items-center justify-center rounded-xl border border-beige bg-cream px-6 py-3.5 text-sm font-medium text-ink transition-colors hover:border-sage-light sm:w-auto"
                    >
                      Log in to existing account
                    </Link>
                  </>
                )}
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-sage">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-olive" strokeWidth={1.5} />
                  Role-based onboarding
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-olive" strokeWidth={1.5} />
                  Clean audit trail
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-olive" strokeWidth={1.5} />
                  Built for buyers &amp; sellers
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Value Props */}
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <div className="grid gap-6 md:grid-cols-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs transition-colors hover:border-sage-light"
                >
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-olive text-gold">
                    <Icon className="h-5 w-5" strokeWidth={1.5} />
                  </div>
                  <h2 className="text-base font-semibold text-ink">
                    {feature.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-sage">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-beige py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-sage sm:flex-row sm:px-6">
          <p>&copy; {new Date().getFullYear()} Meio-Termo. All rights reserved.</p>
          <p>Private Fintech Settlement Infrastructure</p>
        </div>
      </footer>
    </div>
  );
}
