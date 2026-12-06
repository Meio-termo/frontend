import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, Gavel, ShieldCheck, Store } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { EmptyState } from '../components/EmptyState';
import {
  SecretPriceInput,
  createDemoSealedHandle,
} from '../components/SecretPriceInput';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { useWallet } from '../context/WalletContext';
import { dealService } from '../services/dealService';

const MAX_BIDS_PER_LISTING = 6;

export function PlaceBidPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { getListingById } = useMarketplace();
  const { balances } = useWallet();

  const listing = id ? getListingById(id) : undefined;

  const [priceInput, setPriceInput] = useState('');
  const [bindingConfirmed, setBindingConfirmed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Demo bid-limit state
  const [bidsUsed, setBidsUsed] = useState(0);
  const [lastBidAmount] = useState<number | null>(null);

  useEffect(() => {
    if (!user) return;
    dealService.getDeals().then((deals) => {
      if (!listing) return;
      const count = deals.filter(
        (d) =>
          d.title.toLowerCase() === listing.title.toLowerCase() &&
          d.buyerEmail === user.email
      ).length;
      setBidsUsed(count);
    });
  }, [listing, user]);

  if (user && !user.isVerified) {
    return (
      <Navigate
        to="/verify"
        state={{ from: `/l/${id}/bid` }}
        replace
      />
    );
  }

  if (!listing) {
    return (
      <DashboardLayout>
        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
          <EmptyState
            icon={Store}
            title="Listing not found"
            description="This listing may have been removed."
            action={
              <Link
                to="/dashboard/marketplace"
                className="rounded-xl bg-olive px-4 py-2 text-xs font-semibold text-cream"
              >
                Back to Marketplace
              </Link>
            }
          />
        </div>
      </DashboardLayout>
    );
  }

  const bidsRemaining = Math.max(MAX_BIDS_PER_LISTING - bidsUsed, 0);
  const minNextBid = lastBidAmount ? Math.ceil(lastBidAmount * 1.05) : 1;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (bidsRemaining <= 0) {
      setError("You've used all 6 bids on this job.");
      return;
    }

    const numeric = Number(priceInput);
    if (!priceInput.trim() || Number.isNaN(numeric) || numeric <= 0) {
      setError('Please enter a valid secret maximum price.');
      return;
    }

    if (lastBidAmount && numeric < minNextBid) {
      setError(
        `Your next bid must be at least 5% higher (minimum US$ ${minNextBid}).`
      );
      return;
    }

    if (numeric * 1.0079 > balances.available) {
      setError(
        'Insufficient available USDG balance (including 0.79% fee headroom). Top up your wallet first.'
      );
      return;
    }

    if (!bindingConfirmed) {
      setError('Please confirm that a winning bid forms a binding deal.');
      return;
    }

    setIsSubmitting(true);
    try {
      // Create sealed handle and clear plaintext immediately
      createDemoSealedHandle();
      setPriceInput('');

      const deal = await dealService.createNegotiationFromListing({
        title: listing.title,
        category: listing.category,
        buyerName: user?.name ?? 'Buyer',
        buyerEmail: user?.email ?? '',
        sellerName: listing.sellerName,
      });

      navigate(`/dashboard/matching/${deal.id}`, { replace: true });
    } catch {
      setError('Unable to submit bid.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <Link
          to={`/l/${listing.id}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-olive hover:text-olive-secondary"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          <span>Back to Listing</span>
        </Link>

        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs sm:p-8">
          <div className="mb-6">
            <span className="text-xs font-medium tracking-widest text-olive uppercase">
              Sealed Bid Entry (Demo)
            </span>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
              {listing.title}
            </h1>
            <p className="mt-1 text-xs text-sage">
              Seller: {listing.sellerName} &middot; Delivery:{' '}
              {listing.deliveryTimeline}
            </p>
          </div>

          {/* Bid Limits */}
          <div className="mb-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-beige bg-cream p-3.5">
              <span className="text-xs text-sage">Bids Remaining</span>
              <p className="mt-1 text-lg font-semibold text-ink">
                {bidsRemaining} / {MAX_BIDS_PER_LISTING}
              </p>
            </div>
            <div className="rounded-xl border border-beige bg-cream p-3.5">
              <span className="text-xs text-sage">Next Allowed</span>
              <p className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-olive">
                <Clock className="h-3.5 w-3.5" strokeWidth={1.5} />
                Now
              </p>
            </div>
            <div className="rounded-xl border border-beige bg-cream p-3.5">
              <span className="text-xs text-sage">Min Next Bid (+5%)</span>
              <p className="mt-1 text-sm font-semibold text-ink">
                US$ {minNextBid.toLocaleString('en-US')}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <SecretPriceInput
              id="secret-bid-max"
              label="Your Secret Maximum Price"
              value={priceInput}
              onChange={setPriceInput}
              helperText={`Available: ${balances.available.toLocaleString('en-US')} USDG`}
            />

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-beige bg-cream p-4 text-xs text-ink">
              <input
                type="checkbox"
                checked={bindingConfirmed}
                onChange={(e) => setBindingConfirmed(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-olive"
              />
              <span>
                <strong>Binding if it wins:</strong> I understand that if my
                sealed maximum overlaps with the seller&apos;s minimum, we meet
                at a fair point in the middle and the deal is binding.
              </span>
            </label>

            {error && (
              <p className="text-xs font-medium text-rose-600">{error}</p>
            )}

            <button
              type="submit"
              disabled={isSubmitting || bidsRemaining <= 0}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-olive px-6 py-3 text-sm font-semibold text-cream shadow-xs hover:bg-olive-secondary disabled:opacity-50"
            >
              <Gavel className="h-4 w-4 text-gold" strokeWidth={1.5} />
              <span>
                {isSubmitting ? 'Submitting Sealed Bid...' : 'Submit Sealed Bid'}
              </span>
            </button>

            <p className="flex items-center justify-center gap-1.5 text-center text-xs text-sage">
              <ShieldCheck className="h-3.5 w-3.5 text-olive" strokeWidth={1.5} />
              Demo mode: your private maximum is never shown to the seller.
            </p>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
