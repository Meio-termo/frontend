import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Handshake, XCircle } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { EmptyState } from '../components/EmptyState';
import { dealService } from '../services/dealService';
import { DEAL_STAGES, type DealRecord } from '../types/deal';

export function NegotiationsPage() {
  const [deals, setDeals] = useState<DealRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    dealService
      .getDeals()
      .then((data) => {
        if (active) setDeals(data);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
          <p className="text-xs font-medium tracking-widest text-olive uppercase">
            Meio-Termo Workspace
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
            My Negotiations
          </h1>
          <p className="mt-1 text-sm text-sage">
            Review simulated matching results and enter Deal Rooms for matched
            transactions.
          </p>
        </div>

        {isLoading ? (
          <div className="flex h-40 items-center justify-center rounded-2xl border border-beige bg-ivory">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-beige border-t-olive" />
          </div>
        ) : deals.length === 0 ? (
          <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
            <EmptyState
              icon={Handshake}
              title="No negotiations yet"
              description="Start a negotiation from the Marketplace to see matching results here."
              action={
                <Link
                  to="/dashboard/marketplace"
                  className="rounded-xl bg-olive px-4 py-2 text-xs font-semibold text-cream hover:bg-olive-secondary"
                >
                  Browse Marketplace
                </Link>
              }
            />
          </div>
        ) : (
          <div className="space-y-4">
            {deals.map((deal) => (
              <div
                key={deal.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-beige bg-ivory p-6 shadow-xs sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium tracking-wider text-olive uppercase">
                      {deal.category}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-beige bg-cream px-2.5 py-0.5 text-xs font-medium text-ink">
                      {deal.outcome === 'matched' ? (
                        <>
                          <CheckCircle2
                            className="h-3.5 w-3.5 text-olive"
                            strokeWidth={1.5}
                          />
                          Match Successful
                        </>
                      ) : (
                        <>
                          <XCircle
                            className="h-3.5 w-3.5 text-sage"
                            strokeWidth={1.5}
                          />
                          No Deal
                        </>
                      )}
                    </span>
                  </div>
                  <h2 className="text-lg font-semibold text-ink">
                    {deal.title}
                  </h2>
                  <p className="text-xs text-sage">
                    {deal.outcome === 'matched'
                      ? `Stage: ${DEAL_STAGES[deal.currentStageIndex]} · ${deal.escrowStatus}`
                      : deal.escrowStatus}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    to={`/dashboard/matching/${deal.id}`}
                    className="rounded-xl border border-beige bg-cream px-4 py-2 text-xs font-semibold text-ink hover:border-sage-light"
                  >
                    View Match Result
                  </Link>
                  {deal.outcome === 'matched' && (
                    <Link
                      to={`/dashboard/deal-room/${deal.id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-olive px-4 py-2 text-xs font-semibold text-cream hover:bg-olive-secondary"
                    >
                      <span>Open Deal Room</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 text-gold"
                        strokeWidth={1.5}
                      />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
