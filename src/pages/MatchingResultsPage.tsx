import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Handshake,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { EmptyState } from '../components/EmptyState';
import { dealService } from '../services/dealService';
import type { DealRecord } from '../types/deal';

export function MatchingResultsPage() {
  const { id } = useParams<{ id: string }>();
  const [deal, setDeal] = useState<DealRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setIsLoading(false);
      return;
    }
    let active = true;
    setIsLoading(true);
    dealService
      .getDealById(id)
      .then((found) => {
        if (active) setDeal(found);
      })
      .catch(() => {
        if (active) setError('Unable to load matching results.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <Link
          to="/dashboard/negotiations"
          className="inline-flex items-center gap-2 text-sm font-medium text-olive hover:text-olive-secondary"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          <span>Back to My Negotiations</span>
        </Link>

        {isLoading ? (
          <div className="flex h-48 items-center justify-center rounded-2xl border border-beige bg-ivory">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-beige border-t-olive" />
          </div>
        ) : error || !deal ? (
          <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
            <EmptyState
              icon={Handshake}
              title="Matching result not found"
              description={
                error ?? 'This negotiation record could not be located.'
              }
              action={
                <Link
                  to="/dashboard/negotiations"
                  className="rounded-xl bg-olive px-4 py-2 text-xs font-semibold text-cream hover:bg-olive-secondary"
                >
                  View My Negotiations
                </Link>
              }
            />
          </div>
        ) : deal.outcome === 'matched' ? (
          <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs sm:p-8">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-olive text-gold">
                <CheckCircle2 className="h-6 w-6" strokeWidth={1.5} />
              </div>
              <div>
                <span className="text-xs font-medium tracking-widest text-olive uppercase">
                  Simulated Matching Result (Demo)
                </span>
                <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
                  Match Successful
                </h1>
                <p className="mt-1 text-sm text-sage">{deal.title}</p>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-beige bg-cream p-4">
                <span className="text-xs text-sage">Final Settlement Price</span>
                <p className="mt-1.5 text-xl font-semibold text-ink">
                  {deal.settlementPrice?.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                  })}{' '}
                  USDG
                </p>
              </div>
              <div className="rounded-xl border border-beige bg-cream p-4">
                <span className="text-xs text-sage">Winning Party</span>
                <p className="mt-1.5 text-base font-semibold text-ink">
                  {deal.winningParty}
                </p>
              </div>
              <div className="rounded-xl border border-beige bg-cream p-4">
                <span className="text-xs text-sage">Escrow Funding Status</span>
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-olive">
                  <ShieldCheck className="h-4 w-4 text-gold" strokeWidth={1.5} />
                  {deal.escrowStatus}
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-beige bg-cream/70 p-4">
              <h2 className="text-xs font-semibold tracking-wider text-olive uppercase">
                Transaction Summary
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-sage">
                {deal.summary}
              </p>
            </div>

            <div className="mt-8 flex justify-end">
              <Link
                to={`/dashboard/deal-room/${deal.id}`}
                className="inline-flex items-center gap-2 rounded-xl bg-olive px-6 py-3 text-sm font-semibold text-cream shadow-xs transition-colors hover:bg-olive-secondary"
              >
                <span>Open Deal Room</span>
                <ArrowRight className="h-4 w-4 text-gold" strokeWidth={1.5} />
              </Link>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs sm:p-8">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-beige bg-cream text-sage">
                <XCircle className="h-6 w-6" strokeWidth={1.5} />
              </div>
              <div>
                <span className="text-xs font-medium tracking-widest text-sage uppercase">
                  Simulated Matching Result (Demo)
                </span>
                <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
                  No Deal
                </h1>
                <p className="mt-1 text-sm text-sage">{deal.title}</p>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-beige bg-cream p-5">
              <h2 className="text-sm font-semibold text-ink">
                Confidential bids did not overlap
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-sage">
                {deal.summary} To preserve confidentiality, neither party&apos;s
                private price limit is disclosed.
              </p>
            </div>

            <div className="mt-4 rounded-xl border border-beige bg-cream p-4">
              <span className="text-xs text-sage">Funds / Refund Status</span>
              <p className="mt-1 text-sm font-semibold text-olive">
                {deal.escrowStatus}
              </p>
            </div>

            <div className="mt-8 flex justify-end">
              <Link
                to="/dashboard/marketplace"
                className="inline-flex items-center gap-2 rounded-xl bg-olive px-6 py-3 text-sm font-semibold text-cream shadow-xs transition-colors hover:bg-olive-secondary"
              >
                <span>Return to Marketplace</span>
                <ArrowRight className="h-4 w-4 text-gold" strokeWidth={1.5} />
              </Link>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
