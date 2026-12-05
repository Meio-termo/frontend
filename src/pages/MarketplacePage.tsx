import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Plus, Search, Store, User } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { EmptyState } from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { LISTING_CATEGORIES as CATEGORIES } from '../data/marketplaceDemoData';

export function MarketplacePage() {
  const { user } = useAuth();
  const { listings } = useMarketplace();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return listings.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.sellerName.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [listings, searchQuery, selectedCategory]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-beige bg-ivory p-6 shadow-xs sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium tracking-widest text-olive uppercase">
              Meio-Termo Marketplace
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
              Browse Verified Listings
            </h1>
            <p className="mt-1 text-sm text-sage">
              Explore services and capabilities from verified sellers.
            </p>
          </div>

          {user?.role === 'seller' && (
            <Link
              to="/dashboard/listings/new"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-olive px-4 py-2.5 text-sm font-semibold text-cream shadow-xs transition-colors hover:bg-olive-secondary"
            >
              <Plus className="h-4 w-4 text-gold" strokeWidth={1.75} />
              <span>Create Listing</span>
            </Link>
          )}
        </div>

        {/* Search & Category Filters */}
        <div className="rounded-2xl border border-beige bg-ivory p-5 shadow-xs">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-sage"
                strokeWidth={1.5}
              />
              <input
                type="text"
                placeholder="Search by title, description, or seller..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-beige bg-cream py-2.5 pr-4 pl-10 text-sm text-ink placeholder:text-sage/70 focus:border-olive focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {(['All', ...CATEGORIES] as const).map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-olive text-cream'
                        : 'border border-beige bg-cream text-ink hover:border-sage-light'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Listings Grid */}
        {filteredListings.length === 0 ? (
          <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
            <EmptyState
              icon={Store}
              title="No matching listings found"
              description="Try adjusting your search query or clearing the category filter."
              action={
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                  }}
                  className="rounded-xl bg-olive px-4 py-2 text-xs font-semibold text-cream hover:bg-olive-secondary"
                >
                  Reset filters
                </button>
              }
            />
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {filteredListings.map((listing) => (
              <Link
                key={listing.id}
                to={`/dashboard/marketplace/${listing.id}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-beige bg-ivory shadow-xs transition-all hover:border-sage-light hover:shadow-md"
              >
                {listing.images[0] && (
                  <div className="h-44 w-full overflow-hidden border-b border-beige bg-cream">
                    <img
                      src={listing.images[0]}
                      alt={listing.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </div>
                )}

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium tracking-wider text-olive uppercase">
                        {listing.category}
                      </span>
                      <span className="rounded-full border border-sage-light/70 bg-cream px-2.5 py-0.5 text-xs font-medium text-olive">
                        {listing.status}
                      </span>
                    </div>

                    <h2 className="mt-2 text-lg font-semibold text-ink group-hover:text-olive">
                      {listing.title}
                    </h2>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-sage">
                      {listing.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-beige pt-4 text-xs text-sage">
                    <div className="flex flex-wrap items-center gap-4">
                      <span className="inline-flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5 text-olive" strokeWidth={1.5} />
                        {listing.sellerName}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-olive" strokeWidth={1.5} />
                        {listing.deliveryTimeline}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 font-semibold text-olive">
                      View
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
