import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Lock,
  Plus,
  Wallet as WalletIcon,
} from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { EmptyState } from '../components/EmptyState';
import { useWallet } from '../context/WalletContext';
import type {
  WalletTransactionStatus,
  WalletTransactionType,
} from '../types/wallet';

type ActiveAction = 'topup' | 'withdraw' | null;
type FlowStep = 'input' | 'confirm' | 'pending' | 'success';

function formatUSDG(value: number): string {
  return `${value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} USDG`;
}

export function WalletPage() {
  const { balances, totalFunds, transactions, isLoading, topUp, withdraw } =
    useWallet();

  const [activeAction, setActiveAction] = useState<ActiveAction>(null);
  const [flowStep, setFlowStep] = useState<FlowStep>('input');
  const [amountInput, setAmountInput] = useState('');
  const [amountError, setAmountError] = useState<string | null>(null);

  const [typeFilter, setTypeFilter] = useState<'All' | WalletTransactionType>(
    'All'
  );
  const [statusFilter, setStatusFilter] = useState<
    'All' | WalletTransactionStatus
  >('All');

  const parsedAmount = Number(amountInput);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      const matchesType = typeFilter === 'All' || tx.type === typeFilter;
      const matchesStatus =
        statusFilter === 'All' || tx.status === statusFilter;
      return matchesType && matchesStatus;
    });
  }, [transactions, typeFilter, statusFilter]);

  const openAction = (action: ActiveAction) => {
    setActiveAction(action);
    setFlowStep('input');
    setAmountInput('');
    setAmountError(null);
  };

  const closeAction = () => {
    setActiveAction(null);
    setFlowStep('input');
    setAmountInput('');
    setAmountError(null);
  };

  const handleReview = (e: FormEvent) => {
    e.preventDefault();
    setAmountError(null);

    if (!amountInput.trim() || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      setAmountError('Please enter a valid amount greater than 0 USDG.');
      return;
    }

    if (activeAction === 'withdraw' && parsedAmount > balances.available) {
      setAmountError('Amount exceeds your available USDG balance.');
      return;
    }

    setFlowStep('confirm');
  };

  const handleConfirm = async () => {
    setFlowStep('pending');
    setAmountError(null);
    try {
      if (activeAction === 'topup') {
        await topUp(parsedAmount);
      } else if (activeAction === 'withdraw') {
        await withdraw(parsedAmount);
      }
      setFlowStep('success');
    } catch (err) {
      setAmountError(
        err instanceof Error ? err.message : 'Demo transaction failed.'
      );
      setFlowStep('input');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-beige bg-ivory p-6 shadow-xs sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium tracking-widest text-olive uppercase">
              USDG Wallet (Demo)
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
              Balances &amp; Settlement Funds
            </h1>
            <p className="mt-1 text-sm text-sage">
              Simulated USDG wallet for demo testing. No real blockchain
              transactions occur.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => openAction('topup')}
              className="inline-flex items-center gap-2 rounded-xl bg-olive px-4 py-2.5 text-sm font-semibold text-cream shadow-xs transition-colors hover:bg-olive-secondary"
            >
              <Plus className="h-4 w-4 text-gold" strokeWidth={1.75} />
              <span>Add Funds</span>
            </button>
            <button
              type="button"
              onClick={() => openAction('withdraw')}
              className="inline-flex items-center gap-2 rounded-xl border border-beige bg-cream px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-sage-light"
            >
              <ArrowUpRight className="h-4 w-4 text-olive" strokeWidth={1.75} />
              <span>Withdraw</span>
            </button>
          </div>
        </div>

        {/* Balance Cards */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-beige bg-ivory p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-sage">
                Available Balance
              </span>
              <WalletIcon className="h-4 w-4 text-olive" strokeWidth={1.5} />
            </div>
            <p className="mt-3 text-2xl font-semibold text-ink">
              {isLoading ? '—' : formatUSDG(balances.available)}
            </p>
            <p className="mt-1 text-xs text-sage">Ready for settlements</p>
          </div>

          <div className="rounded-2xl border border-beige bg-ivory p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-sage">
                Locked Balance
              </span>
              <Lock className="h-4 w-4 text-olive" strokeWidth={1.5} />
            </div>
            <p className="mt-3 text-2xl font-semibold text-ink">
              {isLoading ? '—' : formatUSDG(balances.locked)}
            </p>
            <p className="mt-1 text-xs text-sage">Held in active milestones</p>
          </div>

          <div className="rounded-2xl border border-beige bg-ivory p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-sage">Total Funds</span>
              <CheckCircle2 className="h-4 w-4 text-gold" strokeWidth={1.5} />
            </div>
            <p className="mt-3 text-2xl font-semibold text-ink">
              {isLoading ? '—' : formatUSDG(totalFunds)}
            </p>
            <p className="mt-1 text-xs text-sage">Available + Locked USDG</p>
          </div>
        </div>

        {/* Top-up / Withdraw Panel */}
        {activeAction && (
          <div className="rounded-2xl border border-sage-light bg-ivory p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-ink">
                {activeAction === 'topup'
                  ? 'Add Funds (Demo Top-up)'
                  : 'Withdraw Funds (Demo)'}
              </h2>
              <button
                type="button"
                onClick={closeAction}
                className="text-xs font-medium text-sage hover:text-ink"
              >
                Close
              </button>
            </div>

            {flowStep === 'input' && (
              <form onSubmit={handleReview} className="space-y-4">
                {activeAction === 'topup' ? (
                  <div>
                    <label className="block text-xs font-medium text-ink">
                      Select Fixed Top-up Amount (USDG)
                    </label>
                    <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {[50, 100, 200, 500].map((preset) => {
                        const selected = Number(amountInput) === preset;
                        return (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => {
                              setAmountInput(String(preset));
                              setAmountError(null);
                            }}
                            className={`rounded-xl border px-4 py-3 text-sm font-semibold transition-colors ${
                              selected
                                ? 'border-olive bg-olive text-cream'
                                : 'border-beige bg-cream text-ink hover:border-sage-light'
                            }`}
                          >
                            {preset} USDG
                          </button>
                        );
                      })}
                    </div>
                    {amountError && (
                      <p className="mt-1.5 text-xs font-medium text-rose-600">
                        {amountError}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="rounded-xl border border-gold/60 bg-cream p-3 text-xs text-ink">
                      <strong>Privacy tip:</strong> Withdrawing an exact amount
                      right after a deal can reveal your price.
                    </div>
                    <div>
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-medium text-ink">
                          Amount (USDG)
                        </label>
                        <span className="text-xs text-sage">
                          Available: {formatUSDG(balances.available)}
                        </span>
                      </div>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="e.g. 1000"
                        value={amountInput}
                        onChange={(e) => setAmountInput(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-beige bg-cream px-3.5 py-2.5 text-sm text-ink placeholder:text-sage/70 focus:border-olive focus:outline-none"
                      />
                      {amountError && (
                        <p className="mt-1.5 text-xs font-medium text-rose-600">
                          {amountError}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={closeAction}
                    className="rounded-xl border border-beige bg-cream px-4 py-2 text-xs font-medium text-ink"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-olive px-5 py-2 text-xs font-semibold text-cream hover:bg-olive-secondary"
                  >
                    Review Summary
                  </button>
                </div>
              </form>
            )}

            {flowStep === 'confirm' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-beige bg-cream p-4 text-sm">
                  <p className="text-xs font-medium tracking-wider text-olive uppercase">
                    Simulated Demo Transaction Summary
                  </p>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-sage">Action</span>
                    <span className="font-medium text-ink">
                      {activeAction === 'topup'
                        ? 'Demo Top-up'
                        : 'Demo Withdrawal'}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-sage">Amount</span>
                    <span className="font-semibold text-ink">
                      {formatUSDG(parsedAmount)}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-sage">Network Fee</span>
                    <span className="text-ink">0.00 USDG (Demo)</span>
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setFlowStep('input')}
                    className="rounded-xl border border-beige bg-cream px-4 py-2 text-xs font-medium text-ink"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirm}
                    className="rounded-xl bg-olive px-5 py-2 text-xs font-semibold text-cream hover:bg-olive-secondary"
                  >
                    Confirm{' '}
                    {activeAction === 'topup' ? 'Top-up' : 'Withdrawal'}
                  </button>
                </div>
              </div>
            )}

            {flowStep === 'pending' && (
              <div className="flex items-center gap-3 rounded-xl border border-beige bg-cream p-5 text-sm text-ink">
                <Clock
                  className="h-5 w-5 animate-spin text-olive"
                  strokeWidth={1.5}
                />
                <div>
                  <p className="font-medium">
                    Processing simulated demo transaction...
                  </p>
                  <p className="text-xs text-sage">
                    Updating your demo USDG balance.
                  </p>
                </div>
              </div>
            )}

            {flowStep === 'success' && (
              <div className="space-y-4">
                <div className="flex items-start gap-3 rounded-xl border border-sage-light bg-cream p-4 text-sm text-ink">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-olive"
                    strokeWidth={1.5}
                  />
                  <div>
                    <p className="font-semibold">
                      Demo{' '}
                      {activeAction === 'topup' ? 'top-up' : 'withdrawal'}{' '}
                      completed
                    </p>
                    <p className="mt-0.5 text-xs text-sage">
                      {formatUSDG(parsedAmount)} has been{' '}
                      {activeAction === 'topup' ? 'added to' : 'withdrawn from'}{' '}
                      your demo available balance.
                    </p>
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={closeAction}
                    className="rounded-xl bg-olive px-5 py-2 text-xs font-semibold text-cream hover:bg-olive-secondary"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Transaction History */}
        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
          <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-semibold text-ink">
                Transaction History
              </h2>
              <p className="text-xs text-sage">
                Simulated deposits, withdrawals, and escrow entries
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <select
                value={typeFilter}
                onChange={(e) =>
                  setTypeFilter(
                    e.target.value as 'All' | WalletTransactionType
                  )
                }
                aria-label="Filter by transaction type"
                className="rounded-xl border border-beige bg-cream px-3 py-1.5 text-xs font-medium text-ink focus:border-olive focus:outline-none"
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
                className="rounded-xl border border-beige bg-cream px-3 py-1.5 text-xs font-medium text-ink focus:border-olive focus:outline-none"
              >
                <option value="All">All Statuses</option>
                <option value="Completed">Completed</option>
                <option value="Pending">Pending</option>
                <option value="Failed">Failed</option>
              </select>
            </div>
          </div>

          {filteredTransactions.length === 0 ? (
            <EmptyState
              icon={WalletIcon}
              title="No transactions found"
              description="No demo transactions match your current filters."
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
              {filteredTransactions.map((tx) => (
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
                        })}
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
