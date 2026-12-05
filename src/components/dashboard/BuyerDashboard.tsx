import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Clock,
  FileText,
  Handshake,
  Plus,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  BUYER_DEMO_ACTIVITY,
  BUYER_DEMO_REQUIREMENTS,
  SUGGESTED_SELLERS,
} from '../../data/dashboardDemoData';
import type { ActivityItem, BuyingRequirement } from '../../types/dashboard';
import { EmptyState } from '../EmptyState';

interface BuyerDashboardProps {
  userName: string;
}

export function BuyerDashboard({ userName }: BuyerDashboardProps) {
  const [activity] = useState<ActivityItem[]>(BUYER_DEMO_ACTIVITY);
  const [requirements, setRequirements] = useState<BuyingRequirement[]>(
    BUYER_DEMO_REQUIREMENTS
  );
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newBudget, setNewBudget] = useState('');
  const [newTimeline, setNewTimeline] = useState('');

  const handleCreateRequirement = (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const created: BuyingRequirement = {
      id: `req-${Date.now()}`,
      title: newTitle.trim(),
      budget: newBudget.trim() || 'Flexible',
      timeline: newTimeline.trim() || '30 days',
      responses: 0,
      status: 'Open',
    };

    setRequirements((prev) => [created, ...prev]);
    setNewTitle('');
    setNewBudget('');
    setNewTimeline('');
    setShowCreateForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Welcome & Quick Action */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-beige bg-ivory p-6 shadow-xs sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium tracking-widest text-olive uppercase">
            Buyer Workspace
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
            Welcome back, {userName}
          </h1>
          <p className="mt-1 text-sm text-sage">
            Track active negotiations, manage requirements, and review verified
            sellers.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateForm((prev) => !prev)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-olive px-4 py-2.5 text-sm font-semibold text-cream shadow-xs transition-colors hover:bg-olive-secondary"
        >
          <Plus className="h-4 w-4 text-gold" strokeWidth={1.75} />
          <span>Create Buying Requirement</span>
        </button>
      </div>

      {/* Quick Create Form */}
      {showCreateForm && (
        <form
          onSubmit={handleCreateRequirement}
          className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs"
        >
          <h2 className="text-base font-semibold text-ink">
            New Buying Requirement
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <input
              type="text"
              placeholder="Requirement title (e.g. Cloud Security Audit)"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              required
              className="rounded-xl border border-beige bg-cream px-3.5 py-2.5 text-sm text-ink placeholder:text-sage/70 focus:border-olive focus:outline-none"
            />
            <input
              type="text"
              placeholder="Budget (e.g. $15,000)"
              value={newBudget}
              onChange={(e) => setNewBudget(e.target.value)}
              className="rounded-xl border border-beige bg-cream px-3.5 py-2.5 text-sm text-ink placeholder:text-sage/70 focus:border-olive focus:outline-none"
            />
            <input
              type="text"
              placeholder="Timeline (e.g. 4 weeks)"
              value={newTimeline}
              onChange={(e) => setNewTimeline(e.target.value)}
              className="rounded-xl border border-beige bg-cream px-3.5 py-2.5 text-sm text-ink placeholder:text-sage/70 focus:border-olive focus:outline-none"
            />
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="rounded-xl border border-beige bg-cream px-4 py-2 text-xs font-medium text-ink hover:border-sage-light"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-olive px-4 py-2 text-xs font-semibold text-cream hover:bg-olive-secondary"
            >
              Publish Requirement
            </button>
          </div>
        </form>
      )}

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
          <p className="mt-1 text-xs text-sage">1 awaiting your review</p>
        </div>

        <div className="rounded-2xl border border-beige bg-ivory p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-sage">
              Pending Actions
            </span>
            <Clock className="h-4 w-4 text-olive" strokeWidth={1.5} />
          </div>
          <p className="mt-3 text-3xl font-semibold text-ink">1</p>
          <p className="mt-1 text-xs text-sage">Milestone approval due</p>
        </div>

        <div className="rounded-2xl border border-beige bg-ivory p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-sage">
              Completed Deals
            </span>
            <CheckCircle2 className="h-4 w-4 text-olive" strokeWidth={1.5} />
          </div>
          <p className="mt-3 text-3xl font-semibold text-ink">6</p>
          <p className="mt-1 text-xs text-sage">$94,200 settled this quarter</p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Negotiation Activity */}
        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink">
              Recent Negotiation Activity
            </h2>
            <span className="text-xs text-sage">Demo data</span>
          </div>

          {activity.length === 0 ? (
            <EmptyState
              icon={Handshake}
              title="No negotiation activity yet"
              description="When you start a negotiation with a seller, updates will appear here."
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

        {/* Suggested Sellers */}
        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink">
              Suggested Sellers
            </h2>
            <Sparkles className="h-4 w-4 text-gold" strokeWidth={1.5} />
          </div>

          <div className="space-y-3">
            {SUGGESTED_SELLERS.map((seller) => (
              <div
                key={seller.id}
                className="rounded-xl border border-beige bg-cream/80 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-ink">
                      {seller.name}
                    </p>
                    <p className="mt-0.5 text-xs text-sage">
                      {seller.category}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-olive">
                    <Star className="h-3.5 w-3.5 fill-gold text-gold" />
                    {seller.rating}
                  </span>
                </div>
                <p className="mt-2 text-xs text-sage">
                  {seller.completedDeals} completed settlements
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* My Buying Requirements */}
      <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-ink">
            My Buying Requirements
          </h2>
          <span className="text-xs text-sage">{requirements.length} active</span>
        </div>

        {requirements.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No buying requirements"
            description="Create a buying requirement to invite proposals from verified sellers."
            action={
              <button
                type="button"
                onClick={() => setShowCreateForm(true)}
                className="rounded-xl bg-olive px-4 py-2 text-xs font-semibold text-cream hover:bg-olive-secondary"
              >
                Create Requirement
              </button>
            }
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {requirements.map((req) => (
              <div
                key={req.id}
                className="rounded-xl border border-beige bg-cream/80 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-ink">{req.title}</p>
                  <span className="rounded-full border border-sage-light/70 bg-ivory px-2.5 py-0.5 text-xs font-medium text-olive">
                    {req.status}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-sage">
                  <span>Budget: {req.budget}</span>
                  <span>Timeline: {req.timeline}</span>
                  <span>{req.responses} seller responses</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
