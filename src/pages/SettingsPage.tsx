import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCircle2,
  Info,
  KeyRound,
  Lock,
  LogOut,
  User,
} from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';

const PREFS_KEY = 'meio_termo_demo_settings_prefs';

interface UserPreferences {
  notifyMatchResults: boolean;
  notifyDeliveryUpdates: boolean;
  notifyDisputes: boolean;
}

const DEFAULT_PREFS: UserPreferences = {
  notifyMatchResults: true,
  notifyDeliveryUpdates: true,
  notifyDisputes: true,
};

function loadPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    return raw ? (JSON.parse(raw) as UserPreferences) : DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
}

export function SettingsPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [prefs, setPrefs] = useState<UserPreferences>(loadPreferences);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // ignore storage quota errors
    }
  }, [prefs]);

  const togglePref = (key: keyof UserPreferences) => {
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
          <p className="text-xs font-medium tracking-widest text-olive uppercase">
            Account &amp; Preferences
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
            Settings
          </h1>
          <p className="mt-1 text-sm text-sage">
            Manage your Meio-Termo account details and notification
            preferences.
          </p>
        </div>

        {/* Profile Information */}
        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
          <div className="mb-4 flex items-center gap-2">
            <User className="h-4 w-4 text-olive" strokeWidth={1.5} />
            <h2 className="text-base font-semibold text-ink">
              Account Information
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-beige bg-cream p-4">
              <span className="text-xs text-sage">Full Name</span>
              <p className="mt-1 text-sm font-semibold text-ink">
                {user?.name ?? '—'}
              </p>
            </div>
            <div className="rounded-xl border border-beige bg-cream p-4">
              <span className="text-xs text-sage">Email Address</span>
              <p className="mt-1 truncate text-sm font-semibold text-ink">
                {user?.email ?? '—'}
              </p>
            </div>
            <div className="rounded-xl border border-beige bg-cream p-4">
              <span className="text-xs text-sage">Active Role</span>
              <p className="mt-1 text-sm font-semibold capitalize text-olive">
                {user?.role ?? '—'}
              </p>
            </div>
          </div>

          <p className="mt-4 text-xs text-sage">
            Profile editing is not enabled in the local mock authentication
            service and will be available when connected to the backend API.
          </p>
        </div>

        {/* Notification Preferences */}
        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-olive" strokeWidth={1.5} />
              <h2 className="text-base font-semibold text-ink">
                Notification Preferences (Demo)
              </h2>
            </div>
            {savedNotice && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-olive">
                <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                Saved locally
              </span>
            )}
          </div>

          <div className="space-y-3">
            {[
              {
                key: 'notifyMatchResults' as const,
                label: 'Matching Results',
                desc: 'Notify when confidential bid matching completes.',
              },
              {
                key: 'notifyDeliveryUpdates' as const,
                label: 'Delivery & Inspection Updates',
                desc: 'Notify when deliverables are submitted or inspection windows change.',
              },
              {
                key: 'notifyDisputes' as const,
                label: 'Dispute & Resolution Alerts',
                desc: 'Notify when dispute evidence or neutral reviewer decisions are posted.',
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-beige bg-cream/80 p-4"
              >
                <div>
                  <p className="text-sm font-medium text-ink">{item.label}</p>
                  <p className="text-xs text-sage">{item.desc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={prefs[item.key]}
                  onChange={() => togglePref(item.key)}
                  className="h-4 w-4 accent-olive"
                />
              </label>
            ))}
          </div>
        </div>

        {/* Security / Password */}
        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
          <div className="mb-2 flex items-center gap-2">
            <Lock className="h-4 w-4 text-olive" strokeWidth={1.5} />
            <h2 className="text-base font-semibold text-ink">
              Password &amp; Security
            </h2>
          </div>
          <p className="text-xs text-sage">
            Password changes and multi-factor authentication are unavailable in
            demo mode and will be enabled once connected to the backend
            authentication service.
          </p>
        </div>

        {/* Agent Permissions */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-beige bg-ivory p-6 shadow-xs sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <KeyRound
              className="mt-0.5 h-5 w-5 shrink-0 text-olive"
              strokeWidth={1.5}
            />
            <div>
              <h2 className="text-base font-semibold text-ink">
                Agent Permissions
              </h2>
              <p className="mt-0.5 text-xs text-sage">
                Manage deliverable-only session key permissions for the
                Meio-Termo Agent.
              </p>
            </div>
          </div>

          <Link
            to="/settings/agent"
            className="inline-flex shrink-0 items-center justify-center rounded-xl border border-beige bg-cream px-4 py-2 text-xs font-semibold text-ink hover:border-sage-light"
          >
            Manage Permissions
          </Link>
        </div>

        {/* Demo-Mode Disclosure & Sign Out */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-beige bg-ivory p-6 shadow-xs sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <Info
              className="mt-0.5 h-5 w-5 shrink-0 text-olive"
              strokeWidth={1.5}
            />
            <div>
              <p className="text-sm font-semibold text-ink">
                Demo Mode Disclosure
              </p>
              <p className="mt-0.5 text-xs text-sage">
                This application runs with simulated localStorage-backed
                services. No real blockchain, FHE, or escrow transactions occur.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-olive px-5 py-2.5 text-xs font-semibold text-cream hover:bg-olive-secondary"
          >
            <LogOut className="h-4 w-4 text-gold" strokeWidth={1.5} />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
