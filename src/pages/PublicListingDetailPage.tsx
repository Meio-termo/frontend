import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, Gavel, ShieldCheck, Store } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';

export function PublicListingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated, user } = useAuth();
  const { getListingById } = useMarketplace();

  const listing = id ? getListingById(id) : undefined;

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Navbar />

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 text-sm font-medium text-olive hover:text-olive-secondary"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          <span>Back to Explore</span>
        </Link>

        {!listing ? (
          <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
            <EmptyState
              icon={Store}
              title="Listing not found"
              description="This listing may have been removed."
              action={
                <Link
                  to="/explore"
                  className="rounded-xl bg-olive px-4 py-2 text-xs font-semibold text-cream"
                >
                  Back to Explore
                </Link>
              }
            />
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-beige bg-ivory shadow-xs">
            {listing.images[0] && (
              <div className="h-64 w-full overflow-hidden border-b border-beige bg-cream">
                <img
                  src={listing.images[0]}
                  alt={listing.title}
                  className="h-full w-full object-cover"
                />
              </div>
            )}
            <div className="p-6 sm:p-8">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium tracking-widest text-olive uppercase">
                  {listing.category}
                </span>
                <span className="rounded-full border border-sage-light/70 bg-cream px-3 py-1 text-xs font-medium text-olive">
                  {listing.status}
                </span>
              </div>

              <h1 className="mt-3 text-2xl font-semibold text-ink sm:text-3xl">
                {listing.title}
              </h1>

              <div className="mt-4 flex flex-wrap gap-6 border-y border-beige py-4 text-sm text-sage">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-olive" strokeWidth={1.5} />
                  Verified seller (identity revealed after match)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-olive" strokeWidth={1.5} />
                  Delivery: <strong className="text-ink">{listing.deliveryTimeline}</strong>
                </span>
              </div>

              <p className="mt-6 whitespace-pre-line text-sm leading-relaxed text-sage">
                {listing.description}
              </p>

              <div className="mt-8">
                {!isAuthenticated ? (
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 rounded-xl bg-olive px-6 py-3 text-sm font-semibold text-cream hover:bg-olive-secondary"
                  >
                    <Gavel className="h-4 w-4 text-gold" strokeWidth={1.5} />
                    <span>Log in as Buyer to Place Bid</span>
                  </Link>
                ) : user?.role === 'buyer' ? (
                  <Link
                    to={`/l/${listing.id}/bid`}
                    className="inline-flex items-center gap-2 rounded-xl bg-olive px-6 py-3 text-sm font-semibold text-cream hover:bg-olive-secondary"
                  >
                    <Gavel className="h-4 w-4 text-gold" strokeWidth={1.5} />
                    <span>Place Sealed Bid</span>
                  </Link>
                ) : (
                  <p className="text-xs text-sage">
                    Switch to a Buyer role to place a bid on this listing.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
