import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  FileUp,
  Trash2,
} from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { supportService } from '../services/supportService';
import {
  SUPPORT_CATEGORIES,
  type SupportCategory,
  type SupportTargetType,
  type SupportTicket,
} from '../types/support';

export function ReportProblemPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();

  const targetType =
    (searchParams.get('type') as SupportTargetType | null) ?? 'general';
  const targetId = searchParams.get('id') ?? undefined;
  const targetTitle = searchParams.get('title') ?? undefined;

  const [category, setCategory] = useState<SupportCategory>(
    SUPPORT_CATEGORIES[0]
  );
  const [description, setDescription] = useState('');
  const [evidenceFiles, setEvidenceFiles] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdTicket, setCreatedTicket] = useState<SupportTicket | null>(
    null
  );

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setEvidenceFiles((prev) => [...prev, file.name]);
    }
    e.target.value = '';
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!description.trim() || description.trim().length < 15) {
      setError('Please provide a description of at least 15 characters.');
      return;
    }

    if (!user) return;

    setIsSubmitting(true);
    try {
      const ticket = await supportService.createTicket({
        userId: user.id,
        userName: user.name,
        userRole: user.role === 'seller' ? 'seller' : 'buyer',
        category,
        description,
        evidenceFiles,
        targetType,
        targetId,
        targetTitle,
      });
      setCreatedTicket(ticket);
    } catch {
      setError('Unable to submit support ticket.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <Link
          to="/support"
          className="inline-flex items-center gap-2 text-sm font-medium text-olive hover:text-olive-secondary"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          <span>Back to My Tickets</span>
        </Link>

        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs sm:p-8">
          <div className="mb-6 flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-olive text-gold">
              <AlertTriangle className="h-5 w-5" strokeWidth={1.5} />
            </div>
            <div>
              <span className="text-xs font-medium tracking-widest text-olive uppercase">
                Support &amp; Safety (Demo)
              </span>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
                Report a Problem
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-sage">
                Money already released can&apos;t be pulled back from the
                blockchain, but we act on the account and give you an evidence
                pack.
              </p>
            </div>
          </div>

          {targetTitle && (
            <div className="mb-5 rounded-xl border border-beige bg-cream p-3.5 text-xs">
              <span className="font-semibold text-olive uppercase">
                Linked {targetType}:
              </span>{' '}
              <span className="font-medium text-ink">{targetTitle}</span>
              {targetId && (
                <span className="ml-2 text-sage">({targetId})</span>
              )}
            </div>
          )}

          {createdTicket ? (
            <div className="space-y-5">
              <div className="flex items-start gap-3 rounded-xl border border-sage-light bg-cream p-4 text-sm text-ink">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-olive"
                  strokeWidth={1.5}
                />
                <div>
                  <p className="font-semibold">
                    Ticket {createdTicket.id} submitted (Demo)
                  </p>
                  <p className="mt-0.5 text-xs text-sage">
                    Your report has been saved locally in demo mode.
                  </p>
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <Link
                  to="/support"
                  className="rounded-xl border border-beige bg-cream px-4 py-2.5 text-xs font-semibold text-ink"
                >
                  All Tickets
                </Link>
                <Link
                  to={`/support/${createdTicket.id}`}
                  className="rounded-xl bg-olive px-5 py-2.5 text-xs font-semibold text-cream hover:bg-olive-secondary"
                >
                  View Ticket
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-ink">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as SupportCategory)
                  }
                  className="mt-1.5 w-full rounded-xl border border-beige bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-olive focus:outline-none"
                >
                  {SUPPORT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-ink">
                  Description
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what happened, including dates or relevant context..."
                  className="mt-1.5 w-full rounded-xl border border-beige bg-cream px-3.5 py-2.5 text-sm text-ink placeholder:text-sage/70 focus:border-olive focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-ink">
                  Evidence Attachments (Optional)
                </label>
                <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-beige bg-cream px-4 py-4 text-xs font-medium text-olive hover:border-sage-light">
                  <FileUp className="h-4 w-4" strokeWidth={1.5} />
                  <span>Attach screenshot or document (Demo)</span>
                  <input
                    type="file"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>

                {evidenceFiles.length > 0 && (
                  <ul className="mt-2.5 space-y-1.5">
                    {evidenceFiles.map((name, idx) => (
                      <li
                        key={`${name}-${idx}`}
                        className="flex items-center justify-between rounded-lg border border-beige bg-cream px-3 py-1.5 text-xs text-ink"
                      >
                        <span className="truncate">{name}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setEvidenceFiles((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          className="text-sage hover:text-rose-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {error && (
                <p className="text-xs font-medium text-rose-600">{error}</p>
              )}

              <div className="flex justify-end gap-3">
                <Link
                  to="/support"
                  className="rounded-xl border border-beige bg-cream px-4 py-2.5 text-xs font-semibold text-ink"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-xl bg-olive px-6 py-2.5 text-xs font-semibold text-cream hover:bg-olive-secondary disabled:opacity-60"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Report'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
