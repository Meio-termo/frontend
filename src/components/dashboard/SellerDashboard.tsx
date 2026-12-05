import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  CheckCircle2,
  Compass,
  Handshake,
  Pencil,
  Plus,
  Store,
  Trash2,
} from 'lucide-react';
import {
  SELLER_DEMO_ACTIVITY,
  SUGGESTED_OPPORTUNITIES,
} from '../../data/dashboardDemoData';
import { useAuth } from '../../context/AuthContext';
import { useMarketplace } from '../../context/MarketplaceContext';
import type { ActivityItem } from '../../types/dashboard';
import { EmptyState } from '../EmptyState';

interface SellerDashboardProps {
  userName: string;
}

export function SellerDashboard({ userName }: SellerDashboardProps) {
  const { user } = useAuth();
  const { listings, deleteListing } = useMarketplace();
  const [activity] = useState<ActivityItem[]>(SELLER_DEMO_ACTIVITY);

  const myListings = listings.filter((item) => item.sellerId === user?.id);

  return (
    <div className="space-y-6">
      {/* Welcome & Quick Action */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-beige bg-ivory p-6 shadow-xs sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium tracking-widest text-olive uppercase">
            Seller Workspace
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
            Welcome back, {userName}
          </h1>
          <p className="mt-1 text-sm text-sage">
            Manage your service listings, respond to buyer inquiries, and track
            settlements.
          </p>
        </div>

        <Link
          to="/dashboard/listings/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-olive px-4 py-2.5 text-sm font-semibold text-cream shadow-xs transition-colors hover:bg-olive-secondary"
        >
          <Plus className="h-4 w-4 text-gold" strokeWidth={1.75} />
          <span>Create Listing</span>
        </Link>
      </div>

      {/* Overview Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-beige bg-ivory p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-sage">
              Active Negotiations
            </span>
            <Handshake className="h-4 w-4 text-olive" strokeWidth={1.5} />
          </div>
          <p className="mt-3 text-3xl font-semibold text-ink">2</p>
          <p className="mt-1 text-xs text-sage">1 requires your response</p>
        </div>

        <div className="rounded-2xl border border-beige bg-ivory p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-sage">
              Active Listings
            </span>
            <Store className="h-4 w-4 text-olive" strokeWidth={1.5} />
          </div>
          <p className="mt-3 text-3xl font-semibold text-ink">
            {myListings.length}
          </p>
          <p className="mt-1 text-xs text-sage">Published to marketplace</p>
        </div>

        <div className="rounded-2xl border border-beige bg-ivory p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-sage">
              Completed Deals
            </span>
            <CheckCircle2 className="h-4 w-4 text-olive" strokeWidth={1.5} />
          </div>
          <p className="mt-3 text-3xl font-semibold text-ink">11</p>
          <p className="mt-1 text-xs text-sage">$142,800 settled to date</p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Buyer Activity */}
        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink">
              Recent Buyer Activity
            </h2>
            <span className="text-xs text-sage">Demo data</span>
          </div>

          {activity.length === 0 ? (
            <EmptyState
              icon={Handshake}
              title="No buyer activity yet"
              description="Inquiries and negotiation updates from buyers will appear here."
            />
          ) : (
            <div className="space-y-3">
              {activity.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-beige bg-cream/80 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-sm font-medium text-ink">{item.title}</p>
                    <p className="mt-0.5 text-xs text-sage">
                      {item.counterparty} &middot; {item.updatedAt}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-ink">
                      {item.amount}
                    </span>
                    <span className="rounded-full border border-gold/60 bg-ivory px-2.5 py-0.5 text-xs font-medium text-olive">
                      {item.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Suggested Opportunities */}
        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink">
              Suggested Opportunities
            </h2>
            <Compass className="h-4 w-4 text-gold" strokeWidth={1.5} />
          </div>

          <div className="space-y-3">
            {SUGGESTED_OPPORTUNITIES.map((opp) => (
              <div
                key={opp.id}
                className="rounded-xl border border-beige bg-cream/80 p-4"
              >
                <p className="text-sm font-medium text-ink">{opp.title}</p>
                <p className="mt-0.5 text-xs text-sage">{opp.buyerName}</p>
                <div className="mt-2.5 flex items-center justify-between text-xs">
                  <span className="font-semibold text-olive">{opp.budget}</span>
                  <span className="text-sage">Due {opp.deadline}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* My Listings */}
      <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-ink">My Listings</h2>
          <span className="text-xs text-sage">
            {myListings.length} published
          </span>
        </div>

        {myListings.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="No listings published"
            description="Create a listing to showcase your services to verified buyers."
            action={
              <Link
                to="/dashboard/listings/new"
                className="inline-block rounded-xl bg-olive px-4 py-2 text-xs font-semibold text-cream hover:bg-olive-secondary"
              >
                Create Listing
              </Link>
            }
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {myListings.map((listing) => (
              <div
                key={listing.id}
                className="flex flex-col justify-between rounded-xl border border-beige bg-cream/80 p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`/dashboard/marketplace/${listing.id}`}
                      className="text-sm font-medium text-ink hover:text-olive"
                    >
                      {listing.title}
                    </Link>
                    <span className="rounded-full border border-sage-light/70 bg-ivory px-2.5 py-0.5 text-xs font-medium text-olive">
                      {listing.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-sage">
                    {listing.category} &middot; Delivery:{' '}
                    {listing.deliveryTimeline}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-end gap-2 border-t border-beige pt-3">
                  <Link
                    to={`/dashboard/listings/${listing.id}/edit`}
                    className="inline-flex items-center gap-1 rounded-lg border border-beige bg-ivory px-2.5 py-1 text-xs font-medium text-ink hover:border-sage-light"
                  >
                    <Pencil className="h-3 w-3 text-olive" strokeWidth={1.5} />
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => deleteListing(listing.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-beige bg-ivory px-2.5 py-1 text-xs font-medium text-rose-700 hover:border-rose-300"
                  >
                    <Trash2 className="h-3 w-3" strokeWidth={1.5} />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
