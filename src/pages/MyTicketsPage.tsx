import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, LifeBuoy, Plus } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { EmptyState } from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import { supportService } from '../services/supportService';
import type { SupportTicket } from '../types/support';

export function MyTicketsPage() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let active = true;
    supportService
      .getTicketsForUser(user.id)
      .then((data) => {
        if (active) setTickets(data);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-beige bg-ivory p-6 shadow-xs sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium tracking-widest text-olive uppercase">
              Support Center (Demo)
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
              My Tickets
            </h1>
            <p className="mt-1 text-sm text-sage">
              Track your support reports, replies, and demo evidence packs.
            </p>
          </div>

          <Link
            to="/support/new"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-olive px-4 py-2.5 text-sm font-semibold text-cream shadow-xs hover:bg-olive-secondary"
          >
            <Plus className="h-4 w-4 text-gold" strokeWidth={1.75} />
            <span>Report a Problem</span>
          </Link>
        </div>

        {isLoading ? (
          <div className="flex h-40 items-center justify-center rounded-2xl border border-beige bg-ivory">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-beige border-t-olive" />
          </div>
        ) : tickets.length === 0 ? (
          <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
            <EmptyState
              icon={LifeBuoy}
              title="No support tickets yet"
              description="If you encounter an issue with a listing, deal, or counterparty, you can report it here."
              action={
                <Link
                  to="/support/new"
                  className="rounded-xl bg-olive px-4 py-2 text-xs font-semibold text-cream hover:bg-olive-secondary"
                >
                  Report a Problem
                </Link>
              }
            />
          </div>
        ) : (
          <div className="space-y-4">
            {tickets.map((ticket) => (
              <div
                key={ticket.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-beige bg-ivory p-6 shadow-xs sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-olive">
                      {ticket.id}
                    </span>
                    <span className="rounded-full border border-gold/60 bg-cream px-2.5 py-0.5 text-xs font-medium text-olive">
                      {ticket.status}
                    </span>
                  </div>
                  <h2 className="text-base font-semibold text-ink">
                    {ticket.category}
                  </h2>
                  <p className="text-xs text-sage">
                    {new Date(ticket.createdAt).toLocaleDateString('en-US')}
                    {ticket.targetTitle
                      ? ` · Linked ${ticket.targetType}: ${ticket.targetTitle}`
                      : ''}
                  </p>
                </div>

                <Link
                  to={`/support/${ticket.id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-olive px-4 py-2 text-xs font-semibold text-cream hover:bg-olive-secondary"
                >
                  <span>View Ticket</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 text-gold"
                    strokeWidth={1.5}
                  />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
