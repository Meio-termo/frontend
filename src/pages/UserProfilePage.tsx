import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  Star,
  User as UserIcon,
  XCircle,
} from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { dealService } from '../services/dealService';
import {
  portfolioService,
  type PortfolioPlatform,
  type PortfolioRecord,
} from '../services/portfolioService';
import { reputationService } from '../services/reputationService';
import type { DealRecord } from '../types/deal';
import type { ReputationReview } from '../types/reputation';

export function UserProfilePage() {
  const { addr } = useParams<{ addr: string }>();
  const { user, isAuthenticated } = useAuth();

  const isOwnProfile = Boolean(
    user && (addr === user.id || addr === 'me')
  );
  const targetUserId = isOwnProfile && user ? user.id : (addr ?? 'unknown');

  const [deals, setDeals] = useState<DealRecord[]>([]);
  const [reviews, setReviews] = useState<ReputationReview[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [platform, setPlatform] = useState<PortfolioPlatform>('GitHub');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      dealService.getDeals(),
      reputationService.getReviews(),
      portfolioService.getPortfolio(targetUserId),
    ])
      .then(([d, r, p]) => {
        if (!active) return;
        setDeals(d);
        setReviews(r);
        setPortfolio(p);
        if (p) {
          setPlatform(p.platform);
          setPortfolioUrl(p.url);
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [targetUserId]);

  const completedDealsCount = useMemo(
    () =>
      deals.filter(
        (d) => d.outcome === 'matched' && d.currentStageIndex === 6
      ).length,
    [deals]
  );

  const avgRating = useMemo(() => {
    if (reviews.length === 0) return '—';
    const sum = reviews.reduce((acc, r) => acc + r.averageScore, 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  const handleStartVerification = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!portfolioUrl.trim().startsWith('http')) {
      setFormError('Please enter a valid portfolio URL starting with http.');
      return;
    }
    if (!user) return;
    setIsBusy(true);
    try {
      const rec = await portfolioService.startVerification(
        user.id,
        platform,
        portfolioUrl
      );
      setPortfolio(rec);
    } finally {
      setIsBusy(false);
    }
  };

  const handleSimulateOutcome = async (succeed: boolean) => {
    if (!user) return;
    setIsBusy(true);
    try {
      const updated = await portfolioService.completeVerification(
        user.id,
        succeed
      );
      setPortfolio(updated);
    } finally {
      setIsBusy(false);
    }
  };

  const content = (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Profile Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-beige bg-ivory p-6 shadow-xs sm:flex-row sm:items-center">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-olive text-gold">
            <UserIcon className="h-6 w-6" strokeWidth={1.5} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold text-ink">
                {isOwnProfile && user ? user.name : `Verified Counterparty`}
              </h1>
              {(isOwnProfile ? user?.isVerified : true) && (
                <span className="inline-flex items-center gap-1 rounded-full border border-sage-light bg-cream px-2.5 py-0.5 text-xs font-medium text-olive">
                  <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Verified
                </span>
              )}
              {portfolio?.status === 'Verified' && (
                <span className="inline-flex items-center gap-1 rounded-full border border-gold/60 bg-cream px-2.5 py-0.5 text-xs font-medium text-olive">
                  <Award className="h-3.5 w-3.5 text-gold" strokeWidth={1.5} />
                  Portfolio verified
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-sage">
              {isOwnProfile && user
                ? `${user.email} · Role: ${user.role}`
                : `Public Profile (${targetUserId})`}
            </p>
          </div>
        </div>

        <Link
          to={`/support/new?type=profile&id=${encodeURIComponent(targetUserId)}&title=${encodeURIComponent(isOwnProfile && user ? user.name : targetUserId)}`}
          className="text-xs font-medium text-sage underline hover:text-olive"
        >
          Report a problem
        </Link>
      </div>

      {/* Metrics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-beige bg-ivory p-5 shadow-xs">
          <span className="text-xs text-sage">Reputation Score</span>
          <p className="mt-2 inline-flex items-center gap-1.5 text-2xl font-semibold text-ink">
            <Star className="h-5 w-5 fill-gold text-gold" />
            {avgRating}
          </p>
        </div>
        <div className="rounded-2xl border border-beige bg-ivory p-5 shadow-xs">
          <span className="text-xs text-sage">Completed Deals</span>
          <p className="mt-2 text-2xl font-semibold text-ink">
            {completedDealsCount}
          </p>
        </div>
        <div className="rounded-2xl border border-beige bg-ivory p-5 shadow-xs">
          <span className="text-xs text-sage">Reviews</span>
          <p className="mt-2 text-2xl font-semibold text-ink">
            {reviews.length}
          </p>
        </div>
      </div>

      {/* Own Profile Only: Tier, Private Limits & Portfolio Verification */}
      {isOwnProfile && (
        <>
          <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
            <h2 className="text-base font-semibold text-ink">
              Tier &amp; Private Limits (Visible Only to You)
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3 text-xs">
              <div className="rounded-xl border border-beige bg-cream p-3.5">
                <span className="text-sage">Current Tier</span>
                <p className="mt-1 font-semibold text-ink">
                  {user?.isVerified ? 'Tier 1 — Verified (Demo)' : 'Tier 0 — Unverified'}
                </p>
              </div>
              <div className="rounded-xl border border-beige bg-cream p-3.5">
                <span className="text-sage">Bid Limit</span>
                <p className="mt-1 font-semibold text-ink">
                  6 bids per listing
                </p>
              </div>
              <div className="rounded-xl border border-beige bg-cream p-3.5">
                <span className="text-sage">Deal Cap</span>
                <p className="mt-1 font-semibold text-ink">
                  R$ 2,000 per deal (Demo)
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-ink">
                  Portfolio Verification (Simulated)
                </h2>
                <p className="text-xs text-sage">
                  Other users only see the &ldquo;Portfolio verified&rdquo;
                  badge before a match—never your private portfolio URL.
                </p>
              </div>
              {portfolio && (
                <span className="rounded-full border border-gold/60 bg-cream px-3 py-1 text-xs font-semibold text-olive">
                  {portfolio.status}
                </span>
              )}
            </div>

            <form onSubmit={handleStartVerification} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-ink">
                    Platform
                  </label>
                  <select
                    value={platform}
                    onChange={(e) =>
                      setPlatform(e.target.value as PortfolioPlatform)
                    }
                    className="mt-1.5 w-full rounded-xl border border-beige bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-olive focus:outline-none"
                  >
                    <option value="GitHub">GitHub</option>
                    <option value="Behance">Behance</option>
                    <option value="Dribbble">Dribbble</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-ink">
                    Portfolio URL
                  </label>
                  <input
                    type="url"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    placeholder="https://github.com/your-handle"
                    className="mt-1.5 w-full rounded-xl border border-beige bg-cream px-3.5 py-2.5 text-sm text-ink placeholder:text-sage/70 focus:border-olive focus:outline-none"
                  />
                </div>
              </div>

              {formError && (
                <p className="text-xs font-medium text-rose-600">{formError}</p>
              )}

              <button
                type="submit"
                disabled={isBusy}
                className="rounded-xl bg-olive px-5 py-2.5 text-xs font-semibold text-cream hover:bg-olive-secondary disabled:opacity-60"
              >
                {portfolio ? 'Update & Start Verification' : 'Start Verification (Demo)'}
              </button>
            </form>

            {portfolio?.status === 'Pending' && (
              <div className="space-y-3 rounded-xl border border-beige bg-cream p-4 text-xs">
                <p className="font-semibold text-ink">
                  Ownership Code: <code className="text-olive">{portfolio.ownershipCode}</code>
                </p>
                <p className="text-sage">
                  Place this code in your {portfolio.platform} bio, then
                  simulate the verification check below:
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void handleSimulateOutcome(true)}
                    disabled={isBusy}
                    className="inline-flex items-center gap-1 rounded-lg bg-olive px-3.5 py-1.5 font-semibold text-cream"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-gold" />
                    Simulate Verified
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleSimulateOutcome(false)}
                    disabled={isBusy}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-300 bg-ivory px-3.5 py-1.5 font-semibold text-rose-700"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Simulate Failed
                  </button>
                </div>
              </div>
            )}

            {portfolio?.status === 'Verified' && (
              <p className="inline-flex items-center gap-1.5 text-xs text-olive">
                <ExternalLink className="h-3.5 w-3.5" />
                Verified {portfolio.platform} portfolio (URL hidden from other
                users until match).
              </p>
            )}
          </div>
        </>
      )}

      {/* Review History */}
      <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
        <h2 className="mb-4 text-base font-semibold text-ink">
          Recent Reviews (Demo)
        </h2>
        {isLoading ? (
          <div className="h-20 animate-pulse rounded-xl bg-cream" />
        ) : reviews.length === 0 ? (
          <p className="text-xs text-sage">No reviews yet.</p>
        ) : (
          <div className="space-y-3">
            {reviews.slice(0, 5).map((rev) => (
              <div
                key={rev.id}
                className="rounded-xl border border-beige bg-cream/80 p-4 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-ink">
                    {rev.dealTitle}
                  </span>
                  <span className="font-semibold text-olive">
                    {rev.averageScore.toFixed(1)} / 5
                  </span>
                </div>
                {rev.comment && (
                  <p className="mt-1 text-sage">{rev.comment}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  if (isAuthenticated) {
    return <DashboardLayout>{content}</DashboardLayout>;
  }

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Navbar />
      <main className="px-4 py-10 sm:px-6">{content}</main>
    </div>
  );
}
