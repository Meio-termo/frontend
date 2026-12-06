import { useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { dealService } from '../../services/dealService';
import type { DealRecord } from '../../types/deal';

interface BuyerInspectionSectionProps {
  deal: DealRecord;
  isBuyer: boolean;
  onUpdate: (updated: DealRecord) => void;
}

function getCountdownText(deadlineIso?: string): string {
  if (!deadlineIso) return '48h 00m remaining';
  const diff = new Date(deadlineIso).getTime() - Date.now();
  if (diff <= 0) return 'Inspection window elapsed';
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return `${hours}h ${mins}m remaining`;
}

export function BuyerInspectionSection({
  deal,
  isBuyer,
  onUpdate,
}: BuyerInspectionSectionProps) {
  const [correctionReason, setCorrectionReason] = useState('');
  const [showCorrectionForm, setShowCorrectionForm] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  const isCompleted = deal.currentStageIndex === 6;
  const isCancelled = deal.escrowStatus === 'Cancelled - Late Delivery (Demo)';

  const handleApprove = async () => {
    setIsBusy(true);
    try {
      const updated = await dealService.approveDelivery(deal.id);
      onUpdate(updated);
    } finally {
      setIsBusy(false);
    }
  };

  const handleAutoReleaseDemo = async () => {
    setIsBusy(true);
    try {
      const updated = await dealService.autoReleaseDelivery(deal.id);
      onUpdate(updated);
    } finally {
      setIsBusy(false);
    }
  };

  const handleExtend = async () => {
    setIsBusy(true);
    try {
      const updated = await dealService.extendInspection(deal.id);
      onUpdate(updated);
    } finally {
      setIsBusy(false);
    }
  };

  const handleRequestCorrection = async (e: FormEvent) => {
    e.preventDefault();
    if (!correctionReason.trim()) return;
    setIsBusy(true);
    try {
      const updated = await dealService.requestCorrection(
        deal.id,
        correctionReason
      );
      onUpdate(updated);
      setShowCorrectionForm(false);
      setCorrectionReason('');
    } finally {
      setIsBusy(false);
    }
  };

  const handleCancelLate = async () => {
    setIsBusy(true);
    try {
      const updated = await dealService.cancelLateDelivery(deal.id);
      onUpdate(updated);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-olive" strokeWidth={1.5} />
          <h2 className="text-base font-semibold text-ink">
            Buyer Inspection &amp; Late Delivery
          </h2>
        </div>

        {deal.delivery && !isCompleted && !isCancelled && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/60 bg-cream px-3 py-1 text-xs font-semibold text-olive">
            <Clock className="h-3.5 w-3.5 text-gold" strokeWidth={1.5} />
            {getCountdownText(deal.inspectionDeadline)}
          </span>
        )}
      </div>

      {isCancelled ? (
        <div className="rounded-xl border border-beige bg-cream p-4 text-sm text-ink">
          <p className="font-semibold">
            Transaction Cancelled — Late Delivery (Demo)
          </p>
          <p className="mt-1 text-xs text-sage">
            Full buyer refund and seller deposit refund outcomes have been
            recorded in demo mode.
          </p>
        </div>
      ) : isCompleted ? (
        <div className="flex items-start gap-3 rounded-xl border border-sage-light bg-cream p-4 text-sm text-ink">
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0 text-olive"
            strokeWidth={1.5}
          />
          <div>
            <p className="font-semibold">
              Escrow {deal.escrowStatus}
            </p>
            <p className="mt-0.5 text-xs text-sage">
              Simulated demo settlement completed.
            </p>
          </div>
        </div>
      ) : !deal.delivery ? (
        <div className="space-y-4">
          <p className="text-xs text-sage">
            Inspection begins once the seller submits deliverables. If the
            seller misses the agreed deadline ({deal.deliveryDeadline}) plus 24
            hours, the buyer may cancel for a full refund.
          </p>
          {isBuyer && (
            <button
              type="button"
              onClick={handleCancelLate}
              disabled={isBusy}
              className="inline-flex items-center gap-1.5 rounded-xl border border-beige bg-cream px-4 py-2 text-xs font-semibold text-rose-700 hover:border-rose-300"
            >
              <AlertTriangle className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Simulate Late Delivery Cancellation (Demo)</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-xl border border-beige bg-cream p-4">
            <p className="text-xs font-semibold text-olive uppercase">
              Submitted Deliverables
            </p>
            <p className="mt-1.5 text-sm text-ink">
              {deal.delivery.description}
            </p>
            <ul className="mt-3 space-y-1.5">
              {deal.delivery.items.map((item) => (
                <li key={item.id} className="text-xs text-sage">
                  &bull; [{item.type.toUpperCase()}] {item.name}
                </li>
              ))}
            </ul>
          </div>

          {isBuyer && (
            <>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleApprove}
                  disabled={isBusy}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-olive px-4 py-2 text-xs font-semibold text-cream hover:bg-olive-secondary disabled:opacity-60"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-gold" strokeWidth={1.5} />
                  <span>Approve Delivery (Demo Release)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowCorrectionForm((prev) => !prev)}
                  disabled={isBusy}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-beige bg-cream px-4 py-2 text-xs font-semibold text-ink hover:border-sage-light"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-olive" strokeWidth={1.5} />
                  <span>Request Correction</span>
                </button>

                {!deal.inspectionExtended && (
                  <button
                    type="button"
                    onClick={handleExtend}
                    disabled={isBusy}
                    className="rounded-xl border border-beige bg-cream px-4 py-2 text-xs font-medium text-ink hover:border-sage-light"
                  >
                    Extend Inspection (+48h)
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleAutoReleaseDemo}
                  disabled={isBusy}
                  className="rounded-xl border border-beige bg-cream px-4 py-2 text-xs font-medium text-sage hover:text-ink"
                >
                  Simulate 48h Auto-Release
                </button>
              </div>

              {showCorrectionForm && (
                <form
                  onSubmit={handleRequestCorrection}
                  className="space-y-3 rounded-xl border border-beige bg-cream p-4"
                >
                  <label className="block text-xs font-medium text-ink">
                    Reason for Correction
                  </label>
                  <textarea
                    rows={2}
                    value={correctionReason}
                    onChange={(e) => setCorrectionReason(e.target.value)}
                    placeholder="Specify what needs to be updated..."
                    required
                    className="w-full rounded-xl border border-beige bg-ivory px-3 py-2 text-sm text-ink focus:border-olive focus:outline-none"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowCorrectionForm(false)}
                      className="rounded-lg border border-beige bg-ivory px-3 py-1.5 text-xs text-ink"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isBusy}
                      className="rounded-lg bg-olive px-4 py-1.5 text-xs font-semibold text-cream"
                    >
                      Send Correction Request
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
