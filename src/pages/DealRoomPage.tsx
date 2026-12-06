import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Check,
  Lock,
  MessageSquare,
  Send,
  ShieldCheck,
  User,
} from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { EmptyState } from '../components/EmptyState';
import { BuyerInspectionSection } from '../components/deal/BuyerInspectionSection';
import { DisputeResolutionSection } from '../components/deal/DisputeResolutionSection';
import { SellerDeliverySection } from '../components/deal/SellerDeliverySection';
import { useAuth } from '../context/AuthContext';
import { dealService } from '../services/dealService';
import { DEAL_STAGES, type DealRecord } from '../types/deal';

export function DealRoomPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();

  const [deal, setDeal] = useState<DealRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [messageInput, setMessageInput] = useState('');
  const [isAdvancing, setIsAdvancing] = useState(false);

  useEffect(() => {
    if (!id) {
      setIsLoading(false);
      return;
    }
    let active = true;
    setIsLoading(true);
    dealService
      .getDealById(id)
      .then((found) => {
        if (active) setDeal(found);
      })
      .catch(() => {
        if (active) setError('Unable to load Deal Room.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleAdvanceStage = async () => {
    if (!deal || deal.currentStageIndex >= DEAL_STAGES.length - 1) return;
    setIsAdvancing(true);
    try {
      const updated = await dealService.advanceStage(deal.id);
      setDeal(updated);
    } finally {
      setIsAdvancing(false);
    }
  };

  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!deal || !messageInput.trim()) return;
    const role = user?.role === 'seller' ? 'seller' : 'buyer';
    const senderName = user?.name ?? (role === 'seller' ? deal.sellerName : deal.buyerName);
    const updated = await dealService.sendMessage(
      deal.id,
      role,
      senderName,
      messageInput
    );
    setDeal(updated);
    setMessageInput('');
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex h-48 items-center justify-center rounded-2xl border border-beige bg-ivory">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-beige border-t-olive" />
        </div>
      </DashboardLayout>
    );
  }

  if (error || !deal || deal.outcome !== 'matched') {
    return (
      <DashboardLayout>
        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
          <EmptyState
            icon={Lock}
            title="Deal Room unavailable"
            description={
              error ??
              'Only successfully matched transactions can access a Deal Room.'
            }
            action={
              <Link
                to="/dashboard/negotiations"
                className="rounded-xl bg-olive px-4 py-2 text-xs font-semibold text-cream hover:bg-olive-secondary"
              >
                Back to My Negotiations
              </Link>
            }
          />
        </div>
      </DashboardLayout>
    );
  }

  const agreedPrice = deal.settlementPrice ?? 0;
  const totalFee = agreedPrice * 0.01;
  const halfFee = agreedPrice * 0.005;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <Link
          to="/dashboard/negotiations"
          className="inline-flex items-center gap-2 text-sm font-medium text-olive hover:text-olive-secondary"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          <span>Back to My Negotiations</span>
        </Link>

        {/* Overview Header */}
        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <span className="text-xs font-medium tracking-widest text-olive uppercase">
                Deal Room (Demo)
              </span>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
                {deal.title}
              </h1>
              <p className="mt-1 text-sm text-sage">{deal.category}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/60 bg-cream px-3 py-1 text-xs font-semibold text-olive">
                <ShieldCheck className="h-3.5 w-3.5 text-gold" strokeWidth={1.5} />
                {deal.escrowStatus}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-beige bg-cream px-3 py-1 text-xs font-medium text-ink">
                <Calendar className="h-3.5 w-3.5 text-olive" strokeWidth={1.5} />
                Due {deal.deliveryDeadline}
              </span>
              <Link
                to={`/support/new?type=deal&id=${deal.id}&title=${encodeURIComponent(deal.title)}`}
                className="text-xs font-medium text-sage underline hover:text-olive"
              >
                Report a problem
              </Link>
            </div>
          </div>

          {/* Financials & Parties */}
          <div className="mt-6 grid gap-4 md:grid-cols-4">
            <div className="rounded-xl border border-beige bg-cream p-4">
              <span className="text-xs text-sage">Final Agreed Price</span>
              <p className="mt-1 text-lg font-semibold text-ink">
                {agreedPrice.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                })}{' '}
                USDG
              </p>
            </div>

            <div className="rounded-xl border border-beige bg-cream p-4">
              <span className="text-xs text-sage">
                1% Success Fee (0.5% each)
              </span>
              <p className="mt-1 text-sm font-semibold text-ink">
                {totalFee.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                })}{' '}
                USDG total
              </p>
              <p className="mt-0.5 text-xs text-sage">
                {halfFee.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                })}{' '}
                USDG Buyer /{' '}
                {halfFee.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                })}{' '}
                USDG Seller
              </p>
            </div>

            <div className="rounded-xl border border-beige bg-cream p-4">
              <span className="inline-flex items-center gap-1 text-xs text-sage">
                <User className="h-3 w-3 text-olive" strokeWidth={1.5} />
                Buyer (Revealed)
              </span>
              <p className="mt-1 text-sm font-semibold text-ink">
                {deal.buyerName}
              </p>
              <p className="mt-0.5 truncate text-xs text-sage">
                {deal.buyerEmail}
              </p>
            </div>

            <div className="rounded-xl border border-beige bg-cream p-4">
              <span className="inline-flex items-center gap-1 text-xs text-sage">
                <User className="h-3 w-3 text-olive" strokeWidth={1.5} />
                Seller (Revealed)
              </span>
              <p className="mt-1 text-sm font-semibold text-ink">
                {deal.sellerName}
              </p>
              <p className="mt-0.5 truncate text-xs text-sage">
                {deal.sellerEmail}
              </p>
            </div>
          </div>
        </div>

        {/* Timeline & Private Chat */}
        <div className="grid gap-6 lg:grid-cols-5">
          {/* 7-Stage Transaction Timeline */}
          <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-ink">
                Transaction Timeline
              </h2>
              {deal.currentStageIndex < DEAL_STAGES.length - 1 && (
                <button
                  type="button"
                  onClick={handleAdvanceStage}
                  disabled={isAdvancing}
                  className="rounded-lg bg-olive px-3 py-1.5 text-xs font-semibold text-cream hover:bg-olive-secondary disabled:opacity-60"
                >
                  {isAdvancing ? 'Updating...' : 'Advance Stage'}
                </button>
              )}
            </div>

            <ol className="space-y-3">
              {DEAL_STAGES.map((stage, idx) => {
                const isDone = idx <= deal.currentStageIndex;
                const isCurrent = idx === deal.currentStageIndex;

                return (
                  <li key={stage} className="flex items-start gap-3">
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                        isDone
                          ? 'bg-olive text-gold'
                          : 'border border-beige bg-cream text-sage'
                      }`}
                    >
                      {isDone ? (
                        <Check className="h-3.5 w-3.5" strokeWidth={2} />
                      ) : (
                        idx + 1
                      )}
                    </span>
                    <div>
                      <p
                        className={`text-sm font-medium ${
                          isCurrent
                            ? 'text-olive'
                            : isDone
                              ? 'text-ink'
                              : 'text-sage'
                        }`}
                      >
                        {stage}
                      </p>
                      {isCurrent && (
                        <p className="text-xs text-gold">Current stage</p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Private Chat */}
          <div className="flex flex-col rounded-2xl border border-beige bg-ivory p-6 shadow-xs lg:col-span-3">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare
                  className="h-4 w-4 text-olive"
                  strokeWidth={1.5}
                />
                <h2 className="text-base font-semibold text-ink">
                  Private Deal Chat
                </h2>
              </div>
              <span className="text-xs text-sage">Demo messaging</span>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto rounded-xl border border-beige bg-cream/70 p-4 max-h-80">
              {deal.messages.length === 0 ? (
                <p className="py-8 text-center text-xs text-sage">
                  No messages yet. Start the conversation below.
                </p>
              ) : (
                deal.messages.map((msg) => {
                  const isOwn = msg.senderRole === user?.role;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${
                        isOwn ? 'items-end' : 'items-start'
                      }`}
                    >
                      <span className="mb-1 text-[11px] text-sage">
                        {msg.senderName} ({msg.senderRole})
                      </span>
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                          isOwn
                            ? 'bg-olive text-cream'
                            : 'border border-beige bg-ivory text-ink'
                        }`}
                      >
                        {msg.text}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <form
              onSubmit={handleSendMessage}
              className="mt-4 flex items-center gap-2"
            >
              <input
                type="text"
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                placeholder="Write a message to your counterparty..."
                className="flex-1 rounded-xl border border-beige bg-cream px-3.5 py-2.5 text-sm text-ink placeholder:text-sage/70 focus:border-olive focus:outline-none"
              />
              <button
                type="submit"
                disabled={!messageInput.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-olive px-4 py-2.5 text-sm font-semibold text-cream hover:bg-olive-secondary disabled:opacity-50"
              >
                <Send className="h-4 w-4 text-gold" strokeWidth={1.5} />
                <span>Send</span>
              </button>
            </form>
          </div>
        </div>

        {/* Delivery, Inspection & Dispute Resolution */}
        <SellerDeliverySection
          deal={deal}
          isSeller={user?.role === 'seller'}
          onUpdate={setDeal}
        />

        <BuyerInspectionSection
          deal={deal}
          isBuyer={user?.role === 'buyer'}
          onUpdate={setDeal}
        />

        <DisputeResolutionSection
          deal={deal}
          userRole={user?.role === 'seller' ? 'seller' : 'buyer'}
          userName={user?.name ?? 'User'}
          onUpdate={setDeal}
        />
      </div>
    </DashboardLayout>
  );
}
