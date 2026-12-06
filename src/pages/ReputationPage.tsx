import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, Clock, Star } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { EmptyState } from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import { dealService } from '../services/dealService';
import { reputationService } from '../services/reputationService';
import type { DealRecord } from '../types/deal';
import type { ReputationReview } from '../types/reputation';

const BUYER_REVIEW_CATEGORIES = ['Quality', 'Timeliness', 'Communication'];
const SELLER_REVIEW_CATEGORIES = [
  'Payment Reliability',
  'Communication',
  'Cooperation',
];

export function ReputationPage() {
  const { user } = useAuth();
  const isBuyer = user?.role !== 'seller';
  const currentRole: 'buyer' | 'seller' = isBuyer ? 'buyer' : 'seller';
  const targetRole: 'buyer' | 'seller' = isBuyer ? 'seller' : 'buyer';
  const categoryLabels = isBuyer
    ? BUYER_REVIEW_CATEGORIES
    : SELLER_REVIEW_CATEGORIES;

  const [deals, setDeals] = useState<DealRecord[]>([]);
  const [reviews, setReviews] = useState<ReputationReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [activeDealId, setActiveDealId] = useState<string | null>(null);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [comment, setComment] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([dealService.getDeals(), reputationService.getReviews()])
      .then(([loadedDeals, loadedReviews]) => {
        if (!active) return;
        setDeals(loadedDeals);
        setReviews(loadedReviews);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const completedDeals = useMemo(
    () =>
      deals.filter(
        (d) => d.outcome === 'matched' && d.currentStageIndex === 6
      ),
    [deals]
  );

  const pendingReviewDeals = useMemo(
    () =>
      completedDeals.filter(
        (d) =>
          !reviews.some(
            (r) => r.dealId === d.id && r.reviewerRole === currentRole
          )
      ),
    [completedDeals, reviews, currentRole]
  );

  const relevantReviews = useMemo(
    () => reviews.filter((r) => r.targetRole === targetRole),
    [reviews, targetRole]
  );

  const metrics = useMemo(() => {
    if (relevantReviews.length === 0) {
      return {
        averageRating: '—',
        categoryAverages: categoryLabels.map((label) => ({
          label,
          score: '—',
        })),
      };
    }

    const overall =
      relevantReviews.reduce((acc, r) => acc + r.averageScore, 0) /
      relevantReviews.length;

    const categoryAverages = categoryLabels.map((label) => {
      const matching = relevantReviews
        .flatMap((r) => r.categories)
        .filter((c) => c.label === label);
      const avg =
        matching.length > 0
          ? (
              matching.reduce((acc, c) => acc + c.score, 0) / matching.length
            ).toFixed(1)
          : '—';
      return { label, score: avg };
    });

    return {
      averageRating: overall.toFixed(1),
      categoryAverages,
    };
  }, [relevantReviews, categoryLabels]);

  const openReviewForm = (dealId: string) => {
    const initial: Record<string, number> = {};
    categoryLabels.forEach((label) => {
      initial[label] = 5;
    });
    setScores(initial);
    setComment('');
    setSubmitError(null);
    setActiveDealId(dealId);
  };

  const handleSubmitReview = async (e: FormEvent, deal: DealRecord) => {
    e.preventDefault();
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const created = await reputationService.submitReview({
        dealId: deal.id,
        dealTitle: deal.title,
        reviewerRole: currentRole,
        reviewerName: user?.name ?? 'User',
        targetRole,
        targetName: isBuyer ? deal.sellerName : deal.buyerName,
        categories: categoryLabels.map((label) => ({
          label,
          score: scores[label] ?? 5,
        })),
        comment,
      });
      setReviews((prev) => [created, ...prev]);
      setActiveDealId(null);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to submit review.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-beige bg-ivory p-6 shadow-xs sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium tracking-widest text-olive uppercase">
              Simulated Reputation Attestations (Demo)
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
              {isBuyer ? 'Seller Reputation & Reviews' : 'Buyer Reputation & Reviews'}
            </h1>
            <p className="mt-1 text-sm text-sage">
              {isBuyer
                ? 'Review completed seller deliveries and inspect verified counterparty metrics.'
                : 'Review completed buyer settlements and inspect counterparty reliability.'}
            </p>
          </div>

          <Link
            to={`/support/new?type=profile&id=${encodeURIComponent(user?.id ?? '')}&title=${encodeURIComponent(user?.name ?? 'Profile')}`}
            className="text-xs font-medium text-sage underline hover:text-olive"
          >
            Report a problem
          </Link>
        </div>

        {/* Overview Metrics */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-beige bg-ivory p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-sage">
                Overall Rating
              </span>
              <Star className="h-4 w-4 fill-gold text-gold" strokeWidth={1.5} />
            </div>
            <p className="mt-3 text-3xl font-semibold text-ink">
              {metrics.averageRating}
            </p>
            <p className="mt-1 text-xs text-sage">
              {relevantReviews.length} simulated reviews
            </p>
          </div>

          <div className="rounded-2xl border border-beige bg-ivory p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-sage">
                Completed Deals
              </span>
              <CheckCircle2 className="h-4 w-4 text-olive" strokeWidth={1.5} />
            </div>
            <p className="mt-3 text-3xl font-semibold text-ink">
              {completedDeals.length}
            </p>
            <p className="mt-1 text-xs text-sage">Eligible for review</p>
          </div>

          {metrics.categoryAverages.slice(0, 2).map((cat) => (
            <div
              key={cat.label}
              className="rounded-2xl border border-beige bg-ivory p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-sage">
                  {cat.label}
                </span>
                <Award className="h-4 w-4 text-olive" strokeWidth={1.5} />
              </div>
              <p className="mt-3 text-3xl font-semibold text-ink">
                {cat.score}
              </p>
              <p className="mt-1 text-xs text-sage">Out of 5.0</p>
            </div>
          ))}
        </div>

        {/* Pending Reviews */}
        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-olive" strokeWidth={1.5} />
              <h2 className="text-base font-semibold text-ink">
                Pending Reviews
              </h2>
            </div>
            <span className="text-xs text-sage">
              {pendingReviewDeals.length} awaiting your review
            </span>
          </div>

          {isLoading ? (
            <div className="flex h-24 items-center justify-center">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-beige border-t-olive" />
            </div>
          ) : pendingReviewDeals.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="No pending reviews"
              description="Only completed Meio-Termo deals can be reviewed, and each party can submit one review per deal."
            />
          ) : (
            <div className="space-y-4">
              {pendingReviewDeals.map((deal) => (
                <div
                  key={deal.id}
                  className="rounded-xl border border-beige bg-cream p-4"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        {deal.title}
                      </p>
                      <p className="mt-0.5 text-xs text-sage">
                        Counterparty:{' '}
                        {isBuyer ? deal.sellerName : deal.buyerName}
                      </p>
                    </div>
                    {activeDealId !== deal.id && (
                      <button
                        type="button"
                        onClick={() => openReviewForm(deal.id)}
                        className="rounded-xl bg-olive px-4 py-2 text-xs font-semibold text-cream hover:bg-olive-secondary"
                      >
                        Leave Review
                      </button>
                    )}
                  </div>

                  {activeDealId === deal.id && (
                    <form
                      onSubmit={(e) => handleSubmitReview(e, deal)}
                      className="mt-4 space-y-4 border-t border-beige pt-4"
                    >
                      <div className="grid gap-4 sm:grid-cols-3">
                        {categoryLabels.map((label) => (
                          <div key={label}>
                            <label className="block text-xs font-medium text-ink">
                              {label}
                            </label>
                            <select
                              value={scores[label] ?? 5}
                              onChange={(e) =>
                                setScores((prev) => ({
                                  ...prev,
                                  [label]: Number(e.target.value),
                                }))
                              }
                              className="mt-1 w-full rounded-xl border border-beige bg-ivory px-3 py-2 text-xs font-medium text-ink focus:border-olive focus:outline-none"
                            >
                              {[5, 4, 3, 2, 1].map((val) => (
                                <option key={val} value={val}>
                                  {val} / 5
                                </option>
                              ))}
                            </select>
                          </div>
                        ))}
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-ink">
                          Written Feedback (Optional)
                        </label>
                        <textarea
                          rows={2}
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          placeholder="Share objective feedback on this completed deal..."
                          className="mt-1 w-full rounded-xl border border-beige bg-ivory px-3 py-2 text-sm text-ink focus:border-olive focus:outline-none"
                        />
                      </div>

                      {submitError && (
                        <p className="text-xs font-medium text-rose-600">
                          {submitError}
                        </p>
                      )}

                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveDealId(null)}
                          className="rounded-xl border border-beige bg-ivory px-4 py-2 text-xs font-medium text-ink"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="rounded-xl bg-olive px-5 py-2 text-xs font-semibold text-cream hover:bg-olive-secondary"
                        >
                          {isSubmitting ? 'Submitting...' : 'Submit Review'}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Review History */}
        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink">Review History</h2>
            <span className="text-xs text-sage">Simulated attestations</span>
          </div>

          {relevantReviews.length === 0 ? (
            <EmptyState
              icon={Award}
              title="No reviews yet"
              description="Completed deal reviews will appear here once submitted."
            />
          ) : (
            <div className="space-y-3">
              {relevantReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-xl border border-beige bg-cream/80 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        {rev.targetName} &middot;{' '}
                        <span className="font-normal text-sage">
                          {rev.dealTitle}
                        </span>
                      </p>
                      <p className="mt-0.5 text-xs text-sage">
                        Reviewed by {rev.reviewerName} on{' '}
                        {new Date(rev.createdAt).toLocaleDateString('en-US')}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full border border-gold/60 bg-ivory px-2.5 py-0.5 text-xs font-semibold text-olive">
                      <Star className="h-3.5 w-3.5 fill-gold text-gold" />
                      {rev.averageScore.toFixed(1)}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-3 text-xs text-sage">
                    {rev.categories.map((c) => (
                      <span key={c.label}>
                        {c.label}: <strong className="text-ink">{c.score}/5</strong>
                      </span>
                    ))}
                  </div>

                  {rev.comment && (
                    <p className="mt-2 text-sm text-ink">{rev.comment}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
