import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Gavel } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { EmptyState } from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import { dealService } from '../services/dealService';
import { DEAL_STAGES, type DealRecord } from '../types/deal';

type BidStatusFilter = 'All' | 'Matched' | 'No Deal' | 'Cancelled';

function getDealBidStatus(deal: DealRecord): Exclude<BidStatusFilter, 'All'> {
  if (deal.escrowStatus === 'Cancelled - Late Delivery (Demo)') {
    return 'Cancelled';
  }
  return deal.outcome === 'matched' ? 'Matched' : 'No Deal';
}

export function MyBidsPage() {
  const { user } = useAuth();
  const [deals, setDeals] = useState<DealRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<BidStatusFilter>('All');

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

  const myBids = useMemo(() => {
    const buyerDeals = deals.filter(
      (d) =>
        d.buyerEmail === user?.email ||
        d.buyerName.toLowerCase() === (user?.name ?? '').toLowerCase()
    );
    if (statusFilter === 'All') return buyerDeals;
    return buyerDeals.filter((d) => getDealBidStatus(d) === statusFilter);
  }, [deals, user, statusFilter]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-beige bg-ivory p-6 shadow-xs sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium tracking-widest text-olive uppercase">
              Buyer Bids (Demo)
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
              My Bids
            </h1>
            <p className="mt-1 text-sm text-sage">
              Track your submitted negotiation requests and matching outcomes.
            </p>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as BidStatusFilter)}
            aria-label="Filter bids by status"
            className="rounded-xl border border-beige bg-cream px-3.5 py-2 text-xs font-medium text-ink focus:border-olive focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Matched">Matched</option>
            <option value="No Deal">No Deal</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {isLoading ? (
          <div className="flex h-40 items-center justify-center rounded-2xl border border-beige bg-ivory">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-beige border-t-olive" />
          </div>
        ) : myBids.length === 0 ? (
          <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
            <EmptyState
              icon={Gavel}
              title="No bids found"
              description="Browse the Marketplace and start a negotiation to submit a bid."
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
            {myBids.map((deal) => {
              const status = getDealBidStatus(deal);
              return (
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
                        {status}
                      </span>
                    </div>
                    <h2 className="mt-1 text-lg font-semibold text-ink">
                      {deal.title}
                    </h2>
                    <p className="mt-0.5 text-xs text-sage">
                      Seller: {deal.sellerName} &middot; Stage:{' '}
                      {DEAL_STAGES[deal.currentStageIndex]}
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
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
