import { useState, type ChangeEvent, type FormEvent } from 'react';
import { FileUp, Scale, ShieldAlert } from 'lucide-react';
import { dealService } from '../../services/dealService';
import type { DealRecord, DisputeCategory } from '../../types/deal';

const DISPUTE_CATEGORIES: DisputeCategory[] = [
  'Incomplete work',
  'Missed deadline',
  'Quality disagreement',
  'Non-delivery',
  'Other',
];

interface DisputeResolutionSectionProps {
  deal: DealRecord;
  userRole: 'buyer' | 'seller';
  userName: string;
  onUpdate: (updated: DealRecord) => void;
}

export function DisputeResolutionSection({
  deal,
  userRole,
  userName,
  onUpdate,
}: DisputeResolutionSectionProps) {
  const [showForm, setShowForm] = useState(false);
  const [category, setCategory] = useState<DisputeCategory>('Incomplete work');
  const [description, setDescription] = useState('');
  const [fileName, setFileName] = useState<string | undefined>(undefined);

  const [evidenceNote, setEvidenceNote] = useState('');
  const [evidenceFile, setEvidenceFile] = useState<string | undefined>(
    undefined
  );
  const [isBusy, setIsBusy] = useState(false);

  const handleFileChange = (
    e: ChangeEvent<HTMLInputElement>,
    setter: (name?: string) => void
  ) => {
    const file = e.target.files?.[0];
    setter(file?.name);
  };

  const handleRaiseDispute = async (e: FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;
    setIsBusy(true);
    try {
      const updated = await dealService.raiseDispute(
        deal.id,
        category,
        description,
        userName,
        fileName
      );
      onUpdate(updated);
      setShowForm(false);
      setDescription('');
      setFileName(undefined);
    } finally {
      setIsBusy(false);
    }
  };

  const handleAddEvidence = async (e: FormEvent) => {
    e.preventDefault();
    if (!evidenceNote.trim()) return;
    setIsBusy(true);
    try {
      const updated = await dealService.addDisputeEvidence(
        deal.id,
        userRole,
        userName,
        evidenceNote,
        evidenceFile
      );
      onUpdate(updated);
      setEvidenceNote('');
      setEvidenceFile(undefined);
    } finally {
      setIsBusy(false);
    }
  };

  const handleSimulateReviewerDecision = async () => {
    setIsBusy(true);
    try {
      const updated = await dealService.simulateNeutralDecision(
        deal.id,
        'Neutral reviewer evaluated submitted evidence from both parties and issued a balanced demo allocation.',
        '50% refunded to Buyer (Demo)',
        '50% released to Seller (Demo)'
      );
      onUpdate(updated);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Scale className="h-4 w-4 text-olive" strokeWidth={1.5} />
          <h2 className="text-base font-semibold text-ink">
            Dispute Resolution
          </h2>
        </div>

        {!deal.dispute && userRole === 'buyer' && (
          <button
            type="button"
            onClick={() => setShowForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-beige bg-cream px-3.5 py-2 text-xs font-semibold text-ink hover:border-sage-light"
          >
            <ShieldAlert className="h-3.5 w-3.5 text-olive" strokeWidth={1.5} />
            <span>Raise Dispute</span>
          </button>
        )}
      </div>

      {!deal.dispute ? (
        showForm ? (
          <form onSubmit={handleRaiseDispute} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-ink">
                  Issue Category
                </label>
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as DisputeCategory)
                  }
                  className="mt-1.5 w-full rounded-xl border border-beige bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-olive focus:outline-none"
                >
                  {DISPUTE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-ink">
                  Supporting Evidence (Optional)
                </label>
                <label className="mt-1.5 flex cursor-pointer items-center gap-2 rounded-xl border border-beige bg-cream px-3.5 py-2.5 text-xs font-medium text-olive hover:border-sage-light">
                  <FileUp className="h-4 w-4" strokeWidth={1.5} />
                  <span>{fileName ?? 'Upload evidence file'}</span>
                  <input
                    type="file"
                    onChange={(e) => handleFileChange(e, setFileName)}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink">
                Description of Issue
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the discrepancy against the agreed terms..."
                required
                className="mt-1.5 w-full rounded-xl border border-beige bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-olive focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-xl border border-beige bg-cream px-4 py-2 text-xs font-medium text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isBusy}
                className="rounded-xl bg-olive px-5 py-2 text-xs font-semibold text-cream hover:bg-olive-secondary"
              >
                Submit Dispute
              </button>
            </div>
          </form>
        ) : (
          <p className="text-xs text-sage">
            No active disputes. If an issue arises during delivery or
            inspection, the buyer may raise a dispute for neutral review.
          </p>
        )
      ) : (
        <div className="space-y-5">
          <div className="rounded-xl border border-beige bg-cream p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-olive uppercase">
                {deal.dispute.category}
              </span>
              <span className="rounded-full border border-gold/60 bg-ivory px-2.5 py-0.5 text-xs font-medium text-olive">
                {deal.dispute.status}
              </span>
            </div>
            <p className="mt-2 text-sm text-ink">{deal.dispute.description}</p>
          </div>

          {/* Evidence Thread */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold tracking-wider text-olive uppercase">
              Submitted Evidence &amp; Responses
            </h3>
            {deal.dispute.evidence.map((ev) => (
              <div
                key={ev.id}
                className="rounded-xl border border-beige bg-cream/80 p-3.5 text-xs"
              >
                <div className="flex items-center justify-between text-sage">
                  <span className="font-semibold text-ink">
                    {ev.submittedByName} ({ev.submittedByRole})
                  </span>
                  <span>
                    {new Date(ev.submittedAt).toLocaleDateString('en-US')}
                  </span>
                </div>
                <p className="mt-1 text-ink">{ev.note}</p>
                {ev.fileName && (
                  <p className="mt-1 text-olive">Attachment: {ev.fileName}</p>
                )}
              </div>
            ))}
          </div>

          {/* Add Evidence / Response */}
          {deal.dispute.status !== 'Resolved (Demo)' && (
            <form
              onSubmit={handleAddEvidence}
              className="space-y-3 rounded-xl border border-beige bg-cream p-4"
            >
              <label className="block text-xs font-medium text-ink">
                Submit Response or Additional Evidence ({userRole})
              </label>
              <textarea
                rows={2}
                value={evidenceNote}
                onChange={(e) => setEvidenceNote(e.target.value)}
                placeholder="Add your response or context for the neutral reviewer..."
                required
                className="w-full rounded-xl border border-beige bg-ivory px-3 py-2 text-sm text-ink focus:border-olive focus:outline-none"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-olive">
                  <FileUp className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>{evidenceFile ?? 'Attach file (optional)'}</span>
                  <input
                    type="file"
                    onChange={(e) => handleFileChange(e, setEvidenceFile)}
                    className="hidden"
                  />
                </label>
                <button
                  type="submit"
                  disabled={isBusy}
                  className="rounded-xl bg-olive px-4 py-2 text-xs font-semibold text-cream hover:bg-olive-secondary"
                >
                  Submit Evidence
                </button>
              </div>
            </form>
          )}

          {/* Neutral Reviewer Decision Screen */}
          {deal.dispute.reviewerDecision ? (
            <div className="rounded-xl border border-sage-light bg-cream p-4">
              <p className="text-xs font-semibold tracking-wider text-olive uppercase">
                Neutral Reviewer Decision (Demo)
              </p>
              <p className="mt-1.5 text-sm text-ink">
                {deal.dispute.reviewerDecision.summary}
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2 text-xs">
                <div className="rounded-lg border border-beige bg-ivory p-2.5">
                  <span className="text-sage">Buyer Allocation:</span>{' '}
                  <strong className="text-ink">
                    {deal.dispute.reviewerDecision.buyerAllocation}
                  </strong>
                </div>
                <div className="rounded-lg border border-beige bg-ivory p-2.5">
                  <span className="text-sage">Seller Allocation:</span>{' '}
                  <strong className="text-ink">
                    {deal.dispute.reviewerDecision.sellerAllocation}
                  </strong>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSimulateReviewerDecision}
                disabled={isBusy}
                className="rounded-xl border border-beige bg-cream px-4 py-2 text-xs font-semibold text-olive hover:border-sage-light"
              >
                Simulate Neutral Reviewer Decision (Demo)
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
