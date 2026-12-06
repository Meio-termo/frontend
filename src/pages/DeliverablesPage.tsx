import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  PackageCheck,
} from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { EmptyState } from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import { dealService } from '../services/dealService';
import type { DealRecord } from '../types/deal';

type DeliverableStatusFilter =
  | 'All'
  | 'Delivery Required'
  | 'Correction Requested'
  | 'Pending Inspection'
  | 'Completed';

function getDeliverableStatus(
  deal: DealRecord
): Exclude<DeliverableStatusFilter, 'All'> {
  if (deal.currentStageIndex === 6) {
    return 'Completed';
  }
  if (deal.currentStageIndex === 5) {
    return 'Pending Inspection';
  }
  if (deal.delivery?.correctionReason) {
    return 'Correction Requested';
  }
  return 'Delivery Required';
}

export function DeliverablesPage() {
  const { user } = useAuth();
  const [deals, setDeals] = useState<DealRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] =
    useState<DeliverableStatusFilter>('All');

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

  const sellerDeals = useMemo(() => {
    const sellerNameLower = (user?.name ?? '').toLowerCase();
    return deals.filter(
      (d) =>
        d.outcome === 'matched' &&
        d.sellerName.toLowerCase() === sellerNameLower
    );
  }, [deals, user]);

  const filteredDeals = useMemo(() => {
    if (statusFilter === 'All') return sellerDeals;
    return sellerDeals.filter((d) => getDeliverableStatus(d) === statusFilter);
  }, [sellerDeals, statusFilter]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-beige bg-ivory p-6 shadow-xs sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium tracking-widest text-olive uppercase">
              Seller Deliverables (Demo)
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
              Deliverables
            </h1>
            <p className="mt-1 text-sm text-sage">
              Track required deliveries, inspection status, and buyer correction
              requests across your Deal Rooms.
            </p>
          </div>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as DeliverableStatusFilter)
            }
            aria-label="Filter deliverables by status"
            className="rounded-xl border border-beige bg-cream px-3.5 py-2.5 text-xs font-medium text-ink focus:border-olive focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Delivery Required">Delivery Required</option>
            <option value="Correction Requested">Correction Requested</option>
            <option value="Pending Inspection">Pending Inspection</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        {/* Deliverables List */}
        {isLoading ? (
          <div className="flex h-40 items-center justify-center rounded-2xl border border-beige bg-ivory">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-beige border-t-olive" />
          </div>
        ) : filteredDeals.length === 0 ? (
          <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
            <EmptyState
              icon={PackageCheck}
              title="No deliverables found"
              description={
                statusFilter === 'All'
                  ? 'You have no matched deals requiring deliverables right now.'
                  : `No deals with status "${statusFilter}".`
              }
            />
          </div>
        ) : (
          <div className="space-y-4">
            {filteredDeals.map((deal) => {
              const status = getDeliverableStatus(deal);
              return (
                <div
                  key={deal.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-beige bg-ivory p-6 shadow-xs sm:flex-row sm:items-center"
                >
                  <div className="space-y-1.5">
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

                    <div className="flex flex-wrap items-center gap-4 text-xs text-sage">
                      <span>
                        Buyer: <strong className="text-ink">{deal.buyerName}</strong>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-olive" strokeWidth={1.5} />
                        Deadline: {deal.deliveryDeadline}
                      </span>
                      {deal.delivery?.submittedAt && (
                        <span>
                          Submitted:{' '}
                          {new Date(deal.delivery.submittedAt).toLocaleDateString(
                            'en-US'
                          )}
                        </span>
                      )}
                    </div>

                    {deal.delivery?.correctionReason && (
                      <p className="inline-flex items-center gap-1.5 text-xs text-olive">
                        <AlertCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
                        Correction requested: {deal.delivery.correctionReason}
                      </p>
                    )}
                  </div>

                  <Link
                    to={`/dashboard/deal-room/${deal.id}`}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-olive px-4 py-2.5 text-xs font-semibold text-cream hover:bg-olive-secondary"
                  >
                    <span>
                      {status === 'Delivery Required' ||
                      status === 'Correction Requested'
                        ? 'Submit in Deal Room'
                        : 'Open Deal Room'}
                    </span>
                    <ArrowRight
                      className="h-3.5 w-3.5 text-gold"
                      strokeWidth={1.5}
                    />
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
