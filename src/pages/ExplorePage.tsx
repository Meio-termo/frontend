import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Search, Store, User } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { Navbar } from '../components/Navbar';
import { useMarketplace } from '../context/MarketplaceContext';
import { LISTING_CATEGORIES } from '../data/marketplaceDemoData';

export function ExplorePage() {
  const { listings } = useMarketplace();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return listings.filter((item) => {
      if (item.status !== 'Active') return false;
      const matchesCat =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchesQ =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [listings, searchQuery, selectedCategory]);

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Navbar />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
          <p className="text-xs font-medium tracking-widest text-olive uppercase">
            Public Marketplace (Demo)
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
            Explore Verified Jobs
          </h1>
          <p className="mt-1 text-sm text-sage">
            Browse active listings without signing in. Sign in as a buyer to
            place a sealed bid.
          </p>
        </div>

        <div className="rounded-2xl border border-beige bg-ivory p-5 shadow-xs">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-sage"
                strokeWidth={1.5}
              />
              <input
                type="text"
                placeholder="Search listings..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-beige bg-cream py-2.5 pr-4 pl-10 text-sm text-ink placeholder:text-sage/70 focus:border-olive focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {(['All', ...LISTING_CATEGORIES] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-colors ${
                    selectedCategory === cat
                      ? 'bg-olive text-cream'
                      : 'border border-beige bg-cream text-ink hover:border-sage-light'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
            <EmptyState
              icon={Store}
              title="No active listings found"
              description="Try clearing your search or category filter."
            />
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {filtered.map((listing) => (
              <Link
                key={listing.id}
                to={`/l/${listing.id}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-beige bg-ivory shadow-xs transition-all hover:border-sage-light hover:shadow-md"
              >
                {listing.images[0] && (
                  <div className="h-44 w-full overflow-hidden border-b border-beige bg-cream">
                    <img
                      src={listing.images[0]}
                      alt={listing.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <span className="text-xs font-medium tracking-wider text-olive uppercase">
                      {listing.category}
                    </span>
                    <h2 className="mt-2 text-lg font-semibold text-ink group-hover:text-olive">
                      {listing.title}
                    </h2>
                    <p className="mt-2 line-clamp-2 text-sm text-sage">
                      {listing.description}
                    </p>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-beige pt-4 text-xs text-sage">
                    <div className="flex items-center gap-4">
                      <span className="inline-flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5 text-olive" strokeWidth={1.5} />
                        Verified seller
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
      </main>
    </div>
  );
}
