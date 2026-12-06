import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  LifeBuoy,
  Send,
} from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { EmptyState } from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import { supportService } from '../services/supportService';
import type { SupportTicket } from '../types/support';

export function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();

  const [ticket, setTicket] = useState<SupportTicket | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [replyText, setReplyText] = useState('');
  const [downloadNotice, setDownloadNotice] = useState(false);

  useEffect(() => {
    if (!id) {
      setIsLoading(false);
      return;
    }
    let active = true;
    supportService
      .getTicketById(id)
      .then((found) => {
        if (active) setTicket(found);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleReply = async (e: FormEvent) => {
    e.preventDefault();
    if (!ticket || !replyText.trim() || !user) return;
    const updated = await supportService.addReply(
      ticket.id,
      user.name,
      user.role === 'seller' ? 'seller' : 'buyer',
      replyText
    );
    setTicket(updated);
    setReplyText('');
  };

  const handleDemoEvidencePack = () => {
    setDownloadNotice(true);
    setTimeout(() => setDownloadNotice(false), 3500);
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex h-40 items-center justify-center rounded-2xl border border-beige bg-ivory">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-beige border-t-olive" />
        </div>
      </DashboardLayout>
    );
  }

  if (!ticket || ticket.userId !== user?.id) {
    return (
      <DashboardLayout>
        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
          <EmptyState
            icon={LifeBuoy}
            title="Ticket not found"
            description="This support ticket does not exist or belongs to another account."
            action={
              <Link
                to="/support"
                className="rounded-xl bg-olive px-4 py-2 text-xs font-semibold text-cream"
              >
                Back to My Tickets
              </Link>
            }
          />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <Link
          to="/support"
          className="inline-flex items-center gap-2 text-sm font-medium text-olive hover:text-olive-secondary"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          <span>Back to My Tickets</span>
        </Link>

        {/* Ticket Header */}
        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-olive">
                  {ticket.id}
                </span>
                <span className="rounded-full border border-gold/60 bg-cream px-2.5 py-0.5 text-xs font-medium text-olive">
                  {ticket.status}
                </span>
              </div>
              <h1 className="mt-1 text-2xl font-semibold text-ink">
                {ticket.category}
              </h1>
              <p className="mt-1 text-xs text-sage">
                Opened on{' '}
                {new Date(ticket.createdAt).toLocaleString('en-US')}
                {ticket.targetTitle
                  ? ` · Linked ${ticket.targetType}: ${ticket.targetTitle}`
                  : ''}
              </p>
            </div>

            <button
              type="button"
              onClick={handleDemoEvidencePack}
              className="inline-flex items-center gap-2 rounded-xl border border-beige bg-cream px-4 py-2.5 text-xs font-semibold text-ink hover:border-sage-light"
            >
              <Download className="h-4 w-4 text-olive" strokeWidth={1.5} />
              <span>Evidence Pack (PDF - Demo)</span>
            </button>
          </div>

          {downloadNotice && (
            <p className="mt-3 text-xs font-medium text-olive">
              Demo mode: Evidence-pack PDF generation requires the backend
              endpoint (`GET /deals/:id/evidence-pack`).
            </p>
          )}

          <p className="mt-4 rounded-xl border border-beige bg-cream p-4 text-sm text-ink">
            {ticket.description}
          </p>

          {ticket.evidenceFiles.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2 text-xs text-sage">
              <span>Attachments:</span>
              {ticket.evidenceFiles.map((f, i) => (
                <span
                  key={`${f}-${i}`}
                  className="rounded-lg border border-beige bg-cream px-2.5 py-1 text-ink"
                >
                  {f}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Conversation */}
        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
          <h2 className="mb-4 text-base font-semibold text-ink">
            Ticket Conversation (Demo)
          </h2>

          <div className="space-y-3">
            {ticket.messages.map((msg) => (
              <div
                key={msg.id}
                className="rounded-xl border border-beige bg-cream/80 p-4 text-sm"
              >
                <div className="flex items-center justify-between text-xs text-sage">
                  <span className="font-semibold text-ink">
                    {msg.senderName}
                  </span>
                  <span>
                    {new Date(msg.timestamp).toLocaleString('en-US')}
                  </span>
                </div>
                <p className="mt-1.5 text-ink">{msg.text}</p>
              </div>
            ))}
          </div>

          <form onSubmit={handleReply} className="mt-4 flex gap-2">
            <input
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Write a reply..."
              className="flex-1 rounded-xl border border-beige bg-cream px-3.5 py-2.5 text-sm text-ink placeholder:text-sage/70 focus:border-olive focus:outline-none"
            />
            <button
              type="submit"
              disabled={!replyText.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-olive px-4 py-2.5 text-sm font-semibold text-cream hover:bg-olive-secondary disabled:opacity-50"
            >
              <Send className="h-4 w-4 text-gold" strokeWidth={1.5} />
              <span>Reply</span>
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
