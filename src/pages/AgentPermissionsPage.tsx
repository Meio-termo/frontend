import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { agentSessionKeyService } from '../services/agentService';
import type { AgentSessionPermission } from '../types/agent';

export function AgentPermissionsPage() {
  const { user } = useAuth();
  const [permission, setPermission] = useState<AgentSessionPermission | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(true);
  const [expiryDays, setExpiryDays] = useState(7);
  const [confirmGrant, setConfirmGrant] = useState(false);
  const [confirmRevoke, setConfirmRevoke] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    let active = true;
    agentSessionKeyService
      .getPermission(user.id)
      .then((perm) => {
        if (active) setPermission(perm);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const handleApprove = async () => {
    if (!user || !confirmGrant) return;
    setIsBusy(true);
    try {
      const updated = await agentSessionKeyService.approvePermission(
        user.id,
        expiryDays
      );
      setPermission(updated);
      setConfirmGrant(false);
    } finally {
      setIsBusy(false);
    }
  };

  const handleRevoke = async () => {
    if (!user || !permission || !confirmRevoke) return;
    setIsBusy(true);
    try {
      const updated = await agentSessionKeyService.revokePermission(
        permission.id,
        user.id
      );
      setPermission(updated);
      setConfirmRevoke(false);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <Link
          to="/dashboard/settings"
          className="inline-flex items-center gap-2 text-sm font-medium text-olive hover:text-olive-secondary"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          <span>Back to Settings</span>
        </Link>

        {/* Header */}
        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs sm:p-8">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-olive text-gold">
              <KeyRound className="h-5 w-5" strokeWidth={1.5} />
            </div>
            <div>
              <span className="text-xs font-medium tracking-widest text-olive uppercase">
                Simulated Session Key (Demo)
              </span>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
                Agent Permissions
              </h1>
              <p className="mt-1 text-sm text-sage">
                The agent can only submit deliverables after your explicit
                approval. It can never place bids, create listings, withdraw
                funds, or approve escrow releases.
              </p>
            </div>
          </div>
        </div>

        {/* Permission Scope & Status */}
        {isLoading ? (
          <div className="flex h-40 items-center justify-center rounded-2xl border border-beige bg-ivory">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-beige border-t-olive" />
          </div>
        ) : (
          permission && (
            <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-ink">
                  Exact Permission Scope
                </h2>
                <span className="rounded-full border border-gold/60 bg-cream px-3 py-1 text-xs font-semibold text-olive">
                  Status: {permission.status}
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-beige bg-cream p-4">
                  <span className="text-xs text-sage">Contract</span>
                  <p className="mt-1 text-sm font-semibold text-ink">
                    {permission.contractLabel}
                  </p>
                </div>
                <div className="rounded-xl border border-beige bg-cream p-4">
                  <span className="text-xs text-sage">Allowed Function</span>
                  <p className="mt-1 font-mono text-xs font-semibold text-olive">
                    {permission.allowedFunction} only
                  </p>
                </div>
                <div className="rounded-xl border border-beige bg-cream p-4">
                  <span className="text-xs text-sage">Maximum Expiry</span>
                  <p className="mt-1 text-sm font-semibold text-ink">
                    7 days max
                  </p>
                </div>
              </div>

              {permission.approvedAt && permission.expiresAt && (
                <div className="grid gap-4 sm:grid-cols-2 text-xs">
                  <div className="rounded-xl border border-beige bg-cream/70 p-3.5">
                    <span className="text-sage">Approved On:</span>{' '}
                    <strong className="text-ink">
                      {new Date(permission.approvedAt).toLocaleString('en-US')}
                    </strong>
                  </div>
                  <div className="rounded-xl border border-beige bg-cream/70 p-3.5">
                    <span className="text-sage">Expires On:</span>{' '}
                    <strong className="text-ink">
                      {new Date(permission.expiresAt).toLocaleString('en-US')}
                    </strong>
                  </div>
                </div>
              )}

              {permission.status === 'Active' ? (
                <div className="space-y-4 border-t border-beige pt-5">
                  <div className="flex items-center gap-2 text-xs font-medium text-olive">
                    <CheckCircle2 className="h-4 w-4" strokeWidth={1.5} />
                    <span>
                      Simulated deliverable-only session key is active.
                    </span>
                  </div>

                  <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-beige bg-cream p-3.5 text-xs text-ink">
                    <input
                      type="checkbox"
                      checked={confirmRevoke}
                      onChange={(e) => setConfirmRevoke(e.target.checked)}
                      className="h-4 w-4 accent-olive"
                    />
                    <span>
                      I confirm I want to revoke the agent&apos;s deliverable
                      permission.
                    </span>
                  </label>

                  <button
                    type="button"
                    onClick={handleRevoke}
                    disabled={!confirmRevoke || isBusy}
                    className="inline-flex items-center gap-2 rounded-xl border border-rose-300 bg-cream px-5 py-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                  >
                    <ShieldAlert className="h-4 w-4" strokeWidth={1.5} />
                    <span>
                      {isBusy ? 'Revoking...' : 'Revoke Permission'}
                    </span>
                  </button>
                </div>
              ) : (
                <div className="space-y-4 border-t border-beige pt-5">
                  <div>
                    <label className="block text-xs font-medium text-ink">
                      Select Expiry Duration (1–7 days)
                    </label>
                    <select
                      value={expiryDays}
                      onChange={(e) => setExpiryDays(Number(e.target.value))}
                      className="mt-1.5 w-full rounded-xl border border-beige bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-olive focus:outline-none sm:w-56"
                    >
                      {[1, 3, 5, 7].map((d) => (
                        <option key={d} value={d}>
                          {d} {d === 1 ? 'day' : 'days'}
                        </option>
                      ))}
                    </select>
                  </div>

                  <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-beige bg-cream p-3.5 text-xs text-ink">
                    <input
                      type="checkbox"
                      checked={confirmGrant}
                      onChange={(e) => setConfirmGrant(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-olive"
                    />
                    <span>
                      I explicitly approve granting{' '}
                      <strong>submitDeliverable</strong> permission only (no
                      bidding, listing, withdrawal, or escrow approval) for{' '}
                      {expiryDays} {expiryDays === 1 ? 'day' : 'days'} in demo
                      mode.
                    </span>
                  </label>

                  <button
                    type="button"
                    onClick={handleApprove}
                    disabled={!confirmGrant || isBusy}
                    className="inline-flex items-center gap-2 rounded-xl bg-olive px-5 py-2.5 text-xs font-semibold text-cream hover:bg-olive-secondary disabled:opacity-50"
                  >
                    <ShieldCheck
                      className="h-4 w-4 text-gold"
                      strokeWidth={1.5}
                    />
                    <span>
                      {isBusy ? 'Approving...' : 'Approve Permission (Demo)'}
                    </span>
                  </button>
                </div>
              )}
            </div>
          )
        )}
      </div>
    </DashboardLayout>
  );
}
