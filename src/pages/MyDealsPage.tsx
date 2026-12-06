import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, CheckCircle2, Clock } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { EmptyState } from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import { dealService } from '../services/dealService';
import { DEAL_STAGES, type DealRecord } from '../types/deal';

type DealStatusFilter = 'All' | 'Active' | 'Completed' | 'Disputed' | 'Cancelled';

function getDealCategoryStatus(
  deal: DealRecord
): Exclude<DealStatusFilter, 'All'> | 'No Deal' {
  if (deal.escrowStatus === 'Cancelled - Late Delivery (Demo)') {
    return 'Cancelled';
  }
  if (deal.escrowStatus === 'Dispute Hold (Demo)' || deal.dispute) {
    return 'Disputed';
  }
  if (deal.outcome === 'no_match') {
    return 'No Deal';
  }
  if (deal.currentStageIndex === 6) {
    return 'Completed';
  }
  return 'Active';
}

export function MyDealsPage() {
  const { user } = useAuth();
  const isSeller = user?.role === 'seller';

  const [deals, setDeals] = useState<DealRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<DealStatusFilter>('All');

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

  const roleDeals = useMemo(() => {
    const userNameLower = (user?.name ?? '').toLowerCase();
    return deals.filter((d) => {
      if (isSeller) {
        return d.sellerName.toLowerCase() === userNameLower;
      }
      return (
        d.buyerEmail === user?.email ||
        d.buyerName.toLowerCase() === userNameLower
      );
    });
  }, [deals, user, isSeller]);

  const summary = useMemo(() => {
    const total = roleDeals.length;
    const active = roleDeals.filter(
      (d) => getDealCategoryStatus(d) === 'Active'
    ).length;
    const completed = roleDeals.filter(
      (d) => getDealCategoryStatus(d) === 'Completed'
    ).length;
    return { total, active, completed };
  }, [roleDeals]);

  const filteredDeals = useMemo(() => {
    if (statusFilter === 'All') return roleDeals;
    return roleDeals.filter((d) => getDealCategoryStatus(d) === statusFilter);
  }, [roleDeals, statusFilter]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-beige bg-ivory p-6 shadow-xs sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium tracking-widest text-olive uppercase">
              Meio-Termo Deals (Demo)
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
              My Deals
            </h1>
            <p className="mt-1 text-sm text-sage">
              Track your active, completed, disputed, and cancelled deals.
            </p>
          </div>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as DealStatusFilter)
            }
            aria-label="Filter deals by status"
            className="rounded-xl border border-beige bg-cream px-3.5 py-2.5 text-xs font-medium text-ink focus:border-olive focus:outline-none"
          >
            <option value="All">All Deals</option>
            <option value="Active">Active</option>
            <option value="Completed">Completed</option>
            <option value="Disputed">Disputed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-beige bg-ivory p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-sage">Total Deals</span>
              <Briefcase className="h-4 w-4 text-olive" strokeWidth={1.5} />
            </div>
            <p className="mt-3 text-3xl font-semibold text-ink">
              {summary.total}
            </p>
          </div>

          <div className="rounded-2xl border border-beige bg-ivory p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-sage">
                Active Deals
              </span>
              <Clock className="h-4 w-4 text-olive" strokeWidth={1.5} />
            </div>
            <p className="mt-3 text-3xl font-semibold text-ink">
              {summary.active}
            </p>
          </div>

          <div className="rounded-2xl border border-beige bg-ivory p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-sage">
                Completed Deals
              </span>
              <CheckCircle2 className="h-4 w-4 text-gold" strokeWidth={1.5} />
            </div>
            <p className="mt-3 text-3xl font-semibold text-ink">
              {summary.completed}
            </p>
          </div>
        </div>

        {/* Deals List */}
        {isLoading ? (
          <div className="flex h-40 items-center justify-center rounded-2xl border border-beige bg-ivory">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-beige border-t-olive" />
          </div>
        ) : filteredDeals.length === 0 ? (
          <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
            <EmptyState
              icon={Briefcase}
              title="No deals found"
              description={
                statusFilter === 'All'
                  ? 'You do not have any deals yet.'
                  : `No ${statusFilter.toLowerCase()} deals found.`
              }
            />
          </div>
        ) : (
          <div className="space-y-4">
            {filteredDeals.map((deal) => {
              const status = getDealCategoryStatus(deal);
              const counterparty = isSeller ? deal.buyerName : deal.sellerName;
              return (
                <div
                  key={deal.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-beige bg-ivory p-6 shadow-xs sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-medium tracking-wider text-olive uppercase">
                        {deal.category}
                      </span>
                      <span className="rounded-full border border-gold/60 bg-cream px-2.5 py-0.5 text-xs font-medium text-olive">
                        {status}
                      </span>
                    </div>
                    <h2 className="text-lg font-semibold text-ink">
                      {deal.title}
                    </h2>
                    <p className="text-xs text-sage">
                      Counterparty: <strong className="text-ink">{counterparty}</strong>{' '}
                      &middot;{' '}
                      {deal.settlementPrice !== null
                        ? `${deal.settlementPrice.toLocaleString('en-US', {
                            minimumFractionDigits: 2,
                          })} USDG`
                        : 'No settlement price'}{' '}
                      &middot; {deal.escrowStatus} &middot; Stage:{' '}
                      {DEAL_STAGES[deal.currentStageIndex]}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {deal.outcome === 'matched' ? (
                      <Link
                        to={`/dashboard/deal-room/${deal.id}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-olive px-4 py-2 text-xs font-semibold text-cream hover:bg-olive-secondary"
                      >
                        <span>View Deal</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 text-gold"
                          strokeWidth={1.5}
                        />
                      </Link>
                    ) : (
                      <Link
                        to={`/dashboard/matching/${deal.id}`}
                        className="rounded-xl border border-beige bg-cream px-4 py-2 text-xs font-semibold text-ink hover:border-sage-light"
                      >
                        View Match Result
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
