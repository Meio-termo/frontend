import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CreditCard,
  Lock,
} from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { EmptyState } from '../components/EmptyState';
import { useWallet } from '../context/WalletContext';
import type {
  WalletTransactionStatus,
  WalletTransactionType,
} from '../types/wallet';

function formatUSDG(value: number): string {
  return `${value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} USDG`;
}

export function TransactionsPage() {
  const { transactions, isLoading } = useWallet();
  const [typeFilter, setTypeFilter] = useState<'All' | WalletTransactionType>(
    'All'
  );
  const [statusFilter, setStatusFilter] = useState<
    'All' | WalletTransactionStatus
  >('All');

  const summary = useMemo(() => {
    const incoming = transactions
      .filter((tx) => tx.type === 'Deposit')
      .reduce((acc, tx) => acc + tx.amount, 0);
    const outgoing = transactions
      .filter((tx) => tx.type === 'Withdrawal' || tx.type === 'Escrow')
      .reduce((acc, tx) => acc + tx.amount, 0);
    return {
      total: transactions.length,
      incoming,
      outgoing,
    };
  }, [transactions]);

  const filtered = useMemo(() => {
    return transactions.filter((tx) => {
      const matchesType = typeFilter === 'All' || tx.type === typeFilter;
      const matchesStatus =
        statusFilter === 'All' || tx.status === statusFilter;
      return matchesType && matchesStatus;
    });
  }, [transactions, typeFilter, statusFilter]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-beige bg-ivory p-6 shadow-xs sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium tracking-widest text-olive uppercase">
              Simulated Ledger (Demo)
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
              Transactions
            </h1>
            <p className="mt-1 text-sm text-sage">
              Review your simulated USDG deposits, withdrawals, and escrow
              entries.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={typeFilter}
              onChange={(e) =>
                setTypeFilter(e.target.value as 'All' | WalletTransactionType)
              }
              aria-label="Filter by transaction type"
              className="rounded-xl border border-beige bg-cream px-3 py-2 text-xs font-medium text-ink focus:border-olive focus:outline-none"
            >
              <option value="All">All Types</option>
              <option value="Deposit">Deposits</option>
              <option value="Withdrawal">Withdrawals</option>
              <option value="Escrow">Escrow</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(
                  e.target.value as 'All' | WalletTransactionStatus
                )
              }
              aria-label="Filter by transaction status"
              className="rounded-xl border border-beige bg-cream px-3 py-2 text-xs font-medium text-ink focus:border-olive focus:outline-none"
            >
              <option value="All">All Statuses</option>
              <option value="Completed">Completed</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
            </select>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-beige bg-ivory p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-sage">
                Total Transactions
              </span>
              <CreditCard className="h-4 w-4 text-olive" strokeWidth={1.5} />
            </div>
            <p className="mt-3 text-3xl font-semibold text-ink">
              {isLoading ? '—' : summary.total}
            </p>
          </div>

          <div className="rounded-2xl border border-beige bg-ivory p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-sage">
                Incoming (Deposits)
              </span>
              <ArrowDownLeft className="h-4 w-4 text-olive" strokeWidth={1.5} />
            </div>
            <p className="mt-3 text-2xl font-semibold text-ink">
              {isLoading ? '—' : formatUSDG(summary.incoming)}
            </p>
          </div>

          <div className="rounded-2xl border border-beige bg-ivory p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-sage">
                Outgoing &amp; Escrow
              </span>
              <ArrowUpRight className="h-4 w-4 text-olive" strokeWidth={1.5} />
            </div>
            <p className="mt-3 text-2xl font-semibold text-ink">
              {isLoading ? '—' : formatUSDG(summary.outgoing)}
            </p>
          </div>
        </div>

        {/* Transactions List */}
        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
          {isLoading ? (
            <div className="flex h-36 items-center justify-center">
              <div className="h-7 w-7 animate-spin rounded-full border-2 border-beige border-t-olive" />
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={CreditCard}
              title="No transactions found"
              description="No simulated transactions match your current filters."
              action={
                <button
                  type="button"
                  onClick={() => {
                    setTypeFilter('All');
                    setStatusFilter('All');
                  }}
                  className="rounded-xl bg-olive px-4 py-2 text-xs font-semibold text-cream hover:bg-olive-secondary"
                >
                  Clear filters
                </button>
              }
            />
          ) : (
            <div className="space-y-3">
              {filtered.map((tx) => (
                <div
                  key={tx.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-beige bg-cream/80 p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ivory text-olive">
                      {tx.type === 'Deposit' ? (
                        <ArrowDownLeft className="h-4 w-4" strokeWidth={1.5} />
                      ) : tx.type === 'Withdrawal' ? (
                        <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                      ) : (
                        <Lock className="h-4 w-4" strokeWidth={1.5} />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-ink">
                        {tx.description}
                      </p>
                      <p className="mt-0.5 text-xs text-sage">
                        {tx.type} &middot;{' '}
                        {new Date(tx.date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}{' '}
                        &middot; Demo
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-ink">
                      {tx.type === 'Withdrawal' ? '-' : '+'}
                      {formatUSDG(tx.amount)}
                    </span>
                    <span className="rounded-full border border-sage-light/70 bg-ivory px-2.5 py-0.5 text-xs font-medium text-olive">
                      {tx.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
