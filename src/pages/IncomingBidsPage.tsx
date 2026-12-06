import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Inbox } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { EmptyState } from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { dealService } from '../services/dealService';
import { DEAL_STAGES, type DealRecord } from '../types/deal';

export function IncomingBidsPage() {
  const { user } = useAuth();
  const { listings } = useMarketplace();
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

  const incomingBids = useMemo(() => {
    const myListingTitles = new Set(
      listings
        .filter((l) => l.sellerId === user?.id)
        .map((l) => l.title.toLowerCase())
    );
    return deals.filter(
      (d) =>
        d.sellerName.toLowerCase() === (user?.name ?? '').toLowerCase() ||
        myListingTitles.has(d.title.toLowerCase())
    );
  }, [deals, listings, user]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
          <p className="text-xs font-medium tracking-widest text-olive uppercase">
            Seller Workspace (Demo)
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
            Incoming Bids
          </h1>
          <p className="mt-1 text-sm text-sage">
            View buyer negotiation activity on your listings. Confidential buyer
            price limits are never disclosed.
          </p>
        </div>

        {isLoading ? (
          <div className="flex h-40 items-center justify-center rounded-2xl border border-beige bg-ivory">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-beige border-t-olive" />
          </div>
        ) : incomingBids.length === 0 ? (
          <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
            <EmptyState
              icon={Inbox}
              title="No incoming bids yet"
              description="When buyers start negotiations on your published listings, they will appear here."
              action={
                <Link
                  to="/dashboard/listings/new"
                  className="rounded-xl bg-olive px-4 py-2 text-xs font-semibold text-cream hover:bg-olive-secondary"
                >
                  Create Listing
                </Link>
              }
            />
          </div>
        ) : (
          <div className="space-y-4">
            {incomingBids.map((deal) => (
              <div
                key={deal.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-beige bg-ivory p-6 shadow-xs sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium tracking-wider text-olive uppercase">
                      {deal.category}
                    </span>
                    <span className="rounded-full border border-beige bg-cream px-2.5 py-0.5 text-xs font-medium text-ink">
                      {deal.outcome === 'matched' ? 'Matched' : 'No Deal'}
                    </span>
                  </div>
                  <h2 className="mt-1 text-lg font-semibold text-ink">
                    {deal.title}
                  </h2>
                  <p className="mt-0.5 text-xs text-sage">
                    Stage: {DEAL_STAGES[deal.currentStageIndex]} &middot;{' '}
                    {deal.escrowStatus}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    to={`/dashboard/matching/${deal.id}`}
                    className="rounded-xl border border-beige bg-cream px-4 py-2 text-xs font-semibold text-ink hover:border-sage-light"
                  >
                    Matching Result
                  </Link>
                  {deal.outcome === 'matched' && (
                    <Link
                      to={`/dashboard/deal-room/${deal.id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-olive px-4 py-2 text-xs font-semibold text-cream hover:bg-olive-secondary"
                    >
                      <span>Deal Room</span>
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
