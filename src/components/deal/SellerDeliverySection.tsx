import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  FileUp,
  Link2,
  PackageCheck,
  Trash2,
} from 'lucide-react';
import { dealService } from '../../services/dealService';
import type { DealRecord, DeliverableItem } from '../../types/deal';

interface SellerDeliverySectionProps {
  deal: DealRecord;
  isSeller: boolean;
  onUpdate: (updated: DealRecord) => void;
}

export function SellerDeliverySection({
  deal,
  isSeller,
  onUpdate,
}: SellerDeliverySectionProps) {
  const [description, setDescription] = useState(
    deal.delivery?.description ?? ''
  );
  const [items, setItems] = useState<DeliverableItem[]>(
    deal.delivery?.items ?? []
  );
  const [linkInput, setLinkInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddLink = () => {
    const trimmed = linkInput.trim();
    if (!trimmed) return;
    setItems((prev) => [
      ...prev,
      { id: `del-${Date.now()}`, name: trimmed, url: trimmed, type: 'link' },
    ]);
    setLinkInput('');
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setItems((prev) => [
      ...prev,
      { id: `del-${Date.now()}`, name: file.name, type: 'file' },
    ]);
    e.target.value = '';
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!description.trim()) {
      setError('Please add a delivery description.');
      return;
    }
    const finalItems = linkInput.trim()
      ? [
          ...items,
          {
            id: `del-${Date.now()}`,
            name: linkInput.trim(),
            url: linkInput.trim(),
            type: 'link' as const,
          },
        ]
      : items;

    if (finalItems.length === 0) {
      setError('Please attach at least one deliverable file or link.');
      return;
    }

    setIsSubmitting(true);
    try {
      const updated = await dealService.submitDelivery(
        deal.id,
        description,
        finalItems
      );
      setItems(finalItems);
      setLinkInput('');
      onUpdate(updated);
    } catch {
      setError('Unable to submit delivery.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <PackageCheck className="h-4 w-4 text-olive" strokeWidth={1.5} />
          <h2 className="text-base font-semibold text-ink">Seller Delivery</h2>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs text-sage">
          <Calendar className="h-3.5 w-3.5 text-olive" strokeWidth={1.5} />
          Agreed Deadline: <strong className="text-ink">{deal.deliveryDeadline}</strong>
        </span>
      </div>

      {deal.delivery?.correctionReason && (
        <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-gold/60 bg-cream p-3.5 text-xs text-ink">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-olive" strokeWidth={1.5} />
          <div>
            <p className="font-semibold">Correction Requested by Buyer</p>
            <p className="mt-0.5 text-sage">{deal.delivery.correctionReason}</p>
          </div>
        </div>
      )}

      {deal.delivery && deal.currentStageIndex >= 5 && (
        <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-sage-light bg-cream p-4 text-sm text-ink">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-olive" strokeWidth={1.5} />
          <div>
            <p className="font-semibold">Deliverable Submitted</p>
            <p className="mt-0.5 text-xs text-sage">
              Submitted on{' '}
              {new Date(deal.delivery.submittedAt).toLocaleString('en-US')}
            </p>
          </div>
        </div>
      )}

      {isSeller && deal.currentStageIndex < 6 ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-ink">
              Delivery Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Summarize what has been delivered and how to verify..."
              className="mt-1.5 w-full rounded-xl border border-beige bg-cream px-3.5 py-2.5 text-sm text-ink placeholder:text-sage/70 focus:border-olive focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="url"
              value={linkInput}
              onChange={(e) => setLinkInput(e.target.value)}
              placeholder="Paste delivery link (e.g. https://...)"
              className="flex-1 rounded-xl border border-beige bg-cream px-3.5 py-2 text-sm text-ink placeholder:text-sage/70 focus:border-olive focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddLink}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-beige bg-cream px-4 py-2 text-xs font-semibold text-ink hover:border-sage-light"
            >
              <Link2 className="h-3.5 w-3.5 text-olive" strokeWidth={1.5} />
              Add Link
            </button>
            <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-beige bg-cream px-4 py-2 text-xs font-semibold text-olive hover:border-sage-light">
              <FileUp className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Upload File</span>
              <input
                type="file"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          {items.length > 0 && (
            <ul className="space-y-2">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between rounded-xl border border-beige bg-cream px-3.5 py-2 text-xs text-ink"
                >
                  <span className="truncate">
                    [{item.type.toUpperCase()}] {item.name}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setItems((prev) => prev.filter((i) => i.id !== item.id))
                    }
                    className="text-sage hover:text-rose-700"
                    aria-label="Remove deliverable"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-olive px-5 py-2.5 text-xs font-semibold text-cream hover:bg-olive-secondary disabled:opacity-60"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Deliverable'}
            </button>
          </div>
        </form>
      ) : (
        !deal.delivery && (
          <p className="text-xs text-sage">
            Waiting for {deal.sellerName} to submit deliverables.
          </p>
        )
      )}
    </div>
  );
}
