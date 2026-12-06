import { useEffect, useState } from 'react';
import { BarChart3, CheckCircle2, Store, TrendingUp, Users } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { EmptyState } from '../components/EmptyState';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { metricsService, type PublicMetrics } from '../services/metricsService';

export function PublicMetricsPage() {
  const { isAuthenticated } = useAuth();
  const [metrics, setMetrics] = useState<PublicMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    metricsService
      .getPublicMetrics()
      .then((data) => {
        if (active) setMetrics(data);
      })
      .catch(() => {
        if (active) setError('Unable to load public metrics.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const maxDeals = metrics
    ? Math.max(...metrics.monthlyTrend.map((m) => m.deals), 1)
    : 1;

  const content = (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs sm:p-8">
        <span className="text-xs font-medium tracking-widest text-olive uppercase">
          Aggregate Marketplace Statistics (Demo)
        </span>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
          Public Metrics
        </h1>
        <p className="mt-1 text-sm text-sage">
          Simulated aggregate figures only. No private bid prices, participant
          identities, or individual transactions are ever exposed.
        </p>
      </div>

      {isLoading ? (
        <div className="flex h-48 items-center justify-center rounded-2xl border border-beige bg-ivory">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-beige border-t-olive" />
        </div>
      ) : error || !metrics ? (
        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
          <EmptyState
            icon={BarChart3}
            title="Metrics unavailable"
            description={error ?? 'No public metrics data available.'}
          />
        </div>
      ) : (
        <>
          {/* Aggregate Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-beige bg-ivory p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-sage">
                  Total Listings
                </span>
                <Store className="h-4 w-4 text-olive" strokeWidth={1.5} />
              </div>
              <p className="mt-3 text-3xl font-semibold text-ink">
                {metrics.totalListings}
              </p>
              <p className="mt-1 text-xs text-sage">Demo aggregate</p>
            </div>

            <div className="rounded-2xl border border-beige bg-ivory p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-sage">
                  Completed Deals
                </span>
                <CheckCircle2
                  className="h-4 w-4 text-olive"
                  strokeWidth={1.5}
                />
              </div>
              <p className="mt-3 text-3xl font-semibold text-ink">
                {metrics.completedDeals}
              </p>
              <p className="mt-1 text-xs text-sage">
                US$ {metrics.totalSettledUsdg.toLocaleString('en-US')} settled
              </p>
            </div>

            <div className="rounded-2xl border border-beige bg-ivory p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-sage">
                  Active Users
                </span>
                <Users className="h-4 w-4 text-olive" strokeWidth={1.5} />
              </div>
              <p className="mt-3 text-3xl font-semibold text-ink">
                {metrics.activeUsers}
              </p>
              <p className="mt-1 text-xs text-sage">Demo aggregate</p>
            </div>

            <div className="rounded-2xl border border-beige bg-ivory p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-sage">
                  Match Rate
                </span>
                <TrendingUp className="h-4 w-4 text-gold" strokeWidth={1.5} />
              </div>
              <p className="mt-3 text-3xl font-semibold text-ink">
                {metrics.matchRatePercent}%
              </p>
              <p className="mt-1 text-xs text-sage">Demo aggregate</p>
            </div>
          </div>

          {/* Activity Trend */}
          <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-base font-semibold text-ink">
                Marketplace Activity Trends (Demo)
              </h2>
              <span className="text-xs text-sage">Monthly completed deals</span>
            </div>

            <div className="grid grid-cols-4 items-end gap-4 pt-4">
              {metrics.monthlyTrend.map((point) => {
                const heightPct = Math.round((point.deals / maxDeals) * 100);
                return (
                  <div
                    key={point.month}
                    className="flex flex-col items-center gap-2"
                  >
                    <span className="text-xs font-semibold text-olive">
                      {point.deals} deals
                    </span>
                    <div className="flex h-36 w-full max-w-16 items-end rounded-xl bg-cream p-1.5">
                      <div
                        className="w-full rounded-lg bg-olive transition-all"
                        style={{ height: `${Math.max(heightPct, 12)}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium text-ink">
                      {point.month}
                    </span>
                    <span className="text-[11px] text-sage">
                      US$ {(point.volumeUsdg / 1000).toFixed(0)}k
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );

  if (isAuthenticated) {
    return <DashboardLayout>{content}</DashboardLayout>;
  }

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Navbar />
      <main className="px-4 py-10 sm:px-6">{content}</main>
    </div>
  );
}
