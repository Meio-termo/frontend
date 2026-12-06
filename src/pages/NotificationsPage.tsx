import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, Circle } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { EmptyState } from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import { notificationService } from '../services/notificationService';
import type {
  AppNotification,
  NotificationCategory,
} from '../types/notification';

export function NotificationsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const role: 'buyer' | 'seller' =
    user?.role === 'seller' ? 'seller' : 'buyer';

  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [readFilter, setReadFilter] = useState<'All' | 'Unread'>('All');
  const [categoryFilter, setCategoryFilter] = useState<
    'All' | NotificationCategory
  >('All');

  useEffect(() => {
    if (!user) return;
    let active = true;
    setIsLoading(true);
    notificationService
      .getNotifications(user.id, role)
      .then((data) => {
        if (active) setNotifications(data);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, role]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const categories = useMemo(
    () => Array.from(new Set(notifications.map((n) => n.category))),
    [notifications]
  );

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      const matchesRead = readFilter === 'All' || !n.read;
      const matchesCat =
        categoryFilter === 'All' || n.category === categoryFilter;
      return matchesRead && matchesCat;
    });
  }, [notifications, readFilter, categoryFilter]);

  const handleMarkAsRead = async (id: string) => {
    if (!user) return;
    const updated = await notificationService.markAsRead(user.id, role, id);
    setNotifications(updated);
  };

  const handleMarkAllAsRead = async () => {
    if (!user) return;
    const updated = await notificationService.markAllAsRead(user.id, role);
    setNotifications(updated);
  };

  const handleOpenNotification = async (notif: AppNotification) => {
    if (!notif.read && user) {
      await handleMarkAsRead(notif.id);
    }
    navigate(notif.targetRoute);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-beige bg-ivory p-6 shadow-xs sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium tracking-widest text-olive uppercase">
              In-App Feed (Demo)
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
              Notifications
            </h1>
            <p className="mt-1 text-sm text-sage">
              {unreadCount} unread {unreadCount === 1 ? 'notification' : 'notifications'} for your {role} account.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={readFilter}
              onChange={(e) =>
                setReadFilter(e.target.value as 'All' | 'Unread')
              }
              aria-label="Filter by read status"
              className="rounded-xl border border-beige bg-cream px-3 py-2 text-xs font-medium text-ink focus:border-olive focus:outline-none"
            >
              <option value="All">All</option>
              <option value="Unread">Unread</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(
                  e.target.value as 'All' | NotificationCategory
                )
              }
              aria-label="Filter by category"
              className="rounded-xl border border-beige bg-cream px-3 py-2 text-xs font-medium text-ink focus:border-olive focus:outline-none"
            >
              <option value="All">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllAsRead}
                className="inline-flex items-center gap-1.5 rounded-xl bg-olive px-4 py-2 text-xs font-semibold text-cream hover:bg-olive-secondary"
              >
                <CheckCheck className="h-3.5 w-3.5 text-gold" strokeWidth={1.5} />
                <span>Mark All as Read</span>
              </button>
            )}
          </div>
        </div>

        {/* List */}
        {isLoading ? (
          <div className="flex h-40 items-center justify-center rounded-2xl border border-beige bg-ivory">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-beige border-t-olive" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
            <EmptyState
              icon={Bell}
              title="No notifications"
              description={
                readFilter === 'Unread'
                  ? 'You are all caught up.'
                  : 'No notifications match your current filters.'
              }
            />
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((notif) => (
              <div
                key={notif.id}
                className={`flex flex-col justify-between gap-3 rounded-2xl border p-5 shadow-xs transition-colors sm:flex-row sm:items-center ${
                  notif.read
                    ? 'border-beige bg-ivory/70'
                    : 'border-sage-light bg-ivory'
                }`}
              >
                <button
                  type="button"
                  onClick={() => void handleOpenNotification(notif)}
                  className="flex-1 text-left"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    {!notif.read && (
                      <Circle
                        className="h-2.5 w-2.5 fill-gold text-gold"
                        strokeWidth={1.5}
                      />
                    )}
                    <span className="text-xs font-medium tracking-wider text-olive uppercase">
                      {notif.category}
                    </span>
                    <span className="text-xs text-sage">
                      &middot;{' '}
                      {new Date(notif.timestamp).toLocaleString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <h2 className="mt-1 text-sm font-semibold text-ink hover:text-olive">
                    {notif.title}
                  </h2>
                  <p className="mt-0.5 text-xs text-sage">
                    {notif.description}
                  </p>
                </button>

                {!notif.read && (
                  <button
                    type="button"
                    onClick={() => void handleMarkAsRead(notif.id)}
                    className="shrink-0 self-start rounded-xl border border-beige bg-cream px-3 py-1.5 text-xs font-medium text-ink hover:border-sage-light sm:self-center"
                  >
                    Mark as read
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
