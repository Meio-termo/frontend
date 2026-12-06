import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, ListChecks, Pencil, Plus, Trash2 } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { EmptyState } from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import type { ListingStatus } from '../types/marketplace';

export function MyListingsPage() {
  const { user } = useAuth();
  const { listings, deleteListing } = useMarketplace();
  const [statusFilter, setStatusFilter] = useState<'All' | ListingStatus>('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const myListings = useMemo(() => {
    const owned = listings.filter((item) => item.sellerId === user?.id);
    if (statusFilter === 'All') return owned;
    return owned.filter((item) => item.status === statusFilter);
  }, [listings, user, statusFilter]);

  const handleConfirmDelete = (id: string) => {
    deleteListing(id);
    setConfirmDeleteId(null);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-beige bg-ivory p-6 shadow-xs sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium tracking-widest text-olive uppercase">
              Seller Workspace
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
              My Listings
            </h1>
            <p className="mt-1 text-sm text-sage">
              Manage your published and paused marketplace listings.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'All' | ListingStatus)
              }
              aria-label="Filter listings by status"
              className="rounded-xl border border-beige bg-cream px-3.5 py-2.5 text-xs font-medium text-ink focus:border-olive focus:outline-none"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Paused">Paused</option>
            </select>

            <Link
              to="/dashboard/listings/new"
              className="inline-flex items-center gap-2 rounded-xl bg-olive px-4 py-2.5 text-sm font-semibold text-cream shadow-xs transition-colors hover:bg-olive-secondary"
            >
              <Plus className="h-4 w-4 text-gold" strokeWidth={1.75} />
              <span>Create Listing</span>
            </Link>
          </div>
        </div>

        {/* Listings */}
        {myListings.length === 0 ? (
          <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
            <EmptyState
              icon={ListChecks}
              title="No listings found"
              description={
                statusFilter === 'All'
                  ? 'You have not published any listings yet.'
                  : `You have no ${statusFilter.toLowerCase()} listings.`
              }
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
          <div className="grid gap-6 md:grid-cols-2">
            {myListings.map((listing) => (
              <div
                key={listing.id}
                className="flex flex-col justify-between rounded-2xl border border-beige bg-ivory p-6 shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium tracking-wider text-olive uppercase">
                      {listing.category}
                    </span>
                    <span className="rounded-full border border-sage-light/70 bg-cream px-2.5 py-0.5 text-xs font-medium text-olive">
                      {listing.status}
                    </span>
                  </div>

                  <h2 className="mt-2 text-lg font-semibold text-ink">
                    {listing.title}
                  </h2>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-sage">
                    {listing.description}
                  </p>

                  <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-sage">
                    <Clock className="h-3.5 w-3.5 text-olive" strokeWidth={1.5} />
                    Delivery: {listing.deliveryTimeline}
                  </p>
                </div>

                <div className="mt-5 border-t border-beige pt-4">
                  {confirmDeleteId === listing.id ? (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-rose-700">
                        Delete this listing?
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg border border-beige bg-cream px-3 py-1.5 text-xs font-medium text-ink"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleConfirmDelete(listing.id)}
                          className="rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-800"
                        >
                          Confirm Delete
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        to={`/dashboard/listings/${listing.id}/edit`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-beige bg-cream px-3.5 py-2 text-xs font-semibold text-ink hover:border-sage-light"
                      >
                        <Pencil className="h-3.5 w-3.5 text-olive" strokeWidth={1.5} />
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(listing.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-beige bg-cream px-3.5 py-2 text-xs font-semibold text-rose-700 hover:border-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                        Delete
                      </button>
                    </div>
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
