import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Handshake,
  Store,
  User,
} from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { EmptyState } from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { dealService } from '../services/dealService';

export function ListingDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { getListingById } = useMarketplace();
  const [negotiationStarted, setNegotiationStarted] = useState(false);
  const [createdDealId, setCreatedDealId] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);

  const listing = id ? getListingById(id) : undefined;

  if (!listing) {
    return (
      <DashboardLayout>
        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
          <EmptyState
            icon={Store}
            title="Listing not found"
            description="This listing may have been removed or is no longer available."
            action={
              <Link
                to="/dashboard/marketplace"
                className="rounded-xl bg-olive px-4 py-2 text-xs font-semibold text-cream hover:bg-olive-secondary"
              >
                Back to Marketplace
              </Link>
            }
          />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <Link
          to="/dashboard/marketplace"
          className="inline-flex items-center gap-2 text-sm font-medium text-olive hover:text-olive-secondary"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          <span>Back to Marketplace</span>
        </Link>

        <div className="overflow-hidden rounded-2xl border border-beige bg-ivory shadow-xs">
          {listing.images.length > 0 && (
            <div className="grid gap-2 border-b border-beige bg-cream p-2 sm:grid-cols-2">
              {listing.images.map((src, idx) => (
                <div
                  key={`${src}-${idx}`}
                  className={`overflow-hidden rounded-xl ${
                    listing.images.length === 1 ? 'sm:col-span-2 h-72' : 'h-56'
                  }`}
                >
                  <img
                    src={src}
                    alt={`${listing.title} preview ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}

          <div className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-medium tracking-widest text-olive uppercase">
                {listing.category}
              </span>
              <span className="rounded-full border border-sage-light/70 bg-cream px-3 py-1 text-xs font-medium text-olive">
                {listing.status}
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              {listing.title}
            </h1>

            <div className="mt-4 flex flex-wrap gap-6 border-y border-beige py-4 text-sm text-sage">
              <span className="inline-flex items-center gap-2">
                <User className="h-4 w-4 text-olive" strokeWidth={1.5} />
                <span>
                  Seller: <strong className="text-ink">{listing.sellerName}</strong>
                </span>
              </span>
              <span className="inline-flex items-center gap-2">
                <Clock className="h-4 w-4 text-olive" strokeWidth={1.5} />
                <span>
                  Delivery:{' '}
                  <strong className="text-ink">{listing.deliveryTimeline}</strong>
                </span>
              </span>
            </div>

            <div className="mt-6">
              <h2 className="text-sm font-semibold text-ink">Description</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-sage">
                {listing.description}
              </p>
            </div>

            {negotiationStarted && (
              <div className="mt-6 flex items-start gap-3 rounded-xl border border-sage-light bg-cream p-4 text-sm text-ink">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-olive"
                  strokeWidth={1.5}
                />
                <div>
                  <p className="font-semibold text-ink">
                    Negotiation request initiated
                  </p>
                  <p className="mt-0.5 text-xs text-sage">
                    {listing.sellerName} has been notified in this demo.{' '}
                    {createdDealId && (
                      <Link
                        to={`/dashboard/matching/${createdDealId}`}
                        className="font-semibold text-olive underline"
                      >
                        View Matching Result
                      </Link>
                    )}
                  </p>
                </div>
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              {user?.role === 'buyer' ? (
                <button
                  type="button"
                  onClick={async () => {
                    setIsStarting(true);
                    try {
                      const deal = await dealService.createNegotiationFromListing({
                        title: listing.title,
                        category: listing.category,
                        buyerName: user.name,
                        buyerEmail: user.email,
                        sellerName: listing.sellerName,
                      });
                      setCreatedDealId(deal.id);
                      setNegotiationStarted(true);
                    } finally {
                      setIsStarting(false);
                    }
                  }}
                  disabled={negotiationStarted || isStarting}
                  className="inline-flex items-center gap-2 rounded-xl bg-olive px-6 py-3 text-sm font-semibold text-cream shadow-xs transition-colors hover:bg-olive-secondary disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Handshake className="h-4 w-4 text-gold" strokeWidth={1.5} />
                  <span>
                    {isStarting
                      ? 'Starting...'
                      : negotiationStarted
                        ? 'Negotiation Requested'
                        : 'Start Negotiation'}
                  </span>
                </button>
              ) : (
                <p className="text-xs text-sage">
                  Switch to a Buyer role to initiate negotiations on listings.
                </p>
              )}

              <Link
                to={`/support/new?type=listing&id=${listing.id}&title=${encodeURIComponent(listing.title)}`}
                className="text-xs font-medium text-sage underline hover:text-olive"
              >
                Report this listing
              </Link>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
