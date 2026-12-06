import type {
  AppNotification,
  NotificationServiceInterface,
} from '../types/notification';

const STORAGE_PREFIX = 'meio_termo_demo_notifications_';
const delay = (ms = 150) => new Promise((resolve) => setTimeout(resolve, ms));

function getStorageKey(userId: string, role: 'buyer' | 'seller'): string {
  return `${STORAGE_PREFIX}${userId}_${role}`;
}

function seedForRole(
  userId: string,
  role: 'buyer' | 'seller'
): AppNotification[] {
  const now = Date.now();
  if (role === 'seller') {
    return [
      {
        id: 'notif-s-1',
        userId,
        userRole: 'seller',
        category: 'New bid received',
        title: 'New backed bid on Dedicated Cloud Infrastructure Setup',
        description:
          'A verified buyer initiated a sealed negotiation. Private bid limits remain hidden.',
        timestamp: new Date(now - 30 * 60 * 1000).toISOString(),
        read: false,
        targetRoute: '/dashboard/incoming-bids',
        isDemo: true,
      },
      {
        id: 'notif-s-2',
        userId,
        userRole: 'seller',
        category: 'Correction requested',
        title: 'Buyer requested a deliverable correction',
        description:
          'Review the requested update in Deal Room deal-201 and resubmit.',
        timestamp: new Date(now - 3 * 60 * 60 * 1000).toISOString(),
        read: false,
        targetRoute: '/dashboard/deal-room/deal-201',
        isDemo: true,
      },
      {
        id: 'notif-s-3',
        userId,
        userRole: 'seller',
        category: 'Agent permission expiry',
        title: 'Agent deliverable session key expires soon',
        description:
          'Review or renew your deliverable-only session key in Agent Permissions.',
        timestamp: new Date(now - 24 * 60 * 60 * 1000).toISOString(),
        read: true,
        targetRoute: '/settings/agent',
        isDemo: true,
      },
    ];
  }

  return [
    {
      id: 'notif-b-1',
      userId,
      userRole: 'buyer',
      category: 'Match found',
      title: 'Match Successful: Dedicated Cloud Infrastructure Setup',
      description:
        'Your sealed bid matched at 18,500.00 USDG. Open the Deal Room to proceed.',
      timestamp: new Date(now - 20 * 60 * 1000).toISOString(),
      read: false,
      targetRoute: '/dashboard/deal-room/deal-201',
      isDemo: true,
    },
    {
      id: 'notif-b-2',
      userId,
      userRole: 'buyer',
      category: 'Inspection reminder',
      title: '48-hour inspection window reminder',
      description:
        'Review submitted deliverables or extend inspection once before auto-release.',
      timestamp: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
      read: false,
      targetRoute: '/dashboard/deal-room/deal-201',
      isDemo: true,
    },
    {
      id: 'notif-b-3',
      userId,
      userRole: 'buyer',
      category: 'No deal',
      title: 'No Deal: ISO-Certified Cold Chain Fulfillment',
      description:
        'Confidential bids did not overlap. Locked demo funds have been unlocked.',
      timestamp: new Date(now - 18 * 60 * 60 * 1000).toISOString(),
      read: true,
      targetRoute: '/dashboard/matching/deal-202',
      isDemo: true,
    },
  ];
}

function readList(userId: string, role: 'buyer' | 'seller'): AppNotification[] {
  const key = getStorageKey(userId, role);
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      return JSON.parse(raw) as AppNotification[];
    }
    const seeded = seedForRole(userId, role);
    localStorage.setItem(key, JSON.stringify(seeded));
    return seeded;
  } catch {
    return seedForRole(userId, role);
  }
}

function writeList(
  userId: string,
  role: 'buyer' | 'seller',
  list: AppNotification[]
): void {
  localStorage.setItem(getStorageKey(userId, role), JSON.stringify(list));
}

/**
 * Demo notification service.
 * Replace with GET /notifications and SSE /events (I10) when backend is ready.
 */
class MockNotificationService implements NotificationServiceInterface {
  async getNotifications(
    userId: string,
    role: 'buyer' | 'seller'
  ): Promise<AppNotification[]> {
    await delay();
    return readList(userId, role);
  }

  async markAsRead(
    userId: string,
    role: 'buyer' | 'seller',
    notificationId: string
  ): Promise<AppNotification[]> {
    await delay(100);
    const updated = readList(userId, role).map((n) =>
      n.id === notificationId ? { ...n, read: true } : n
    );
    writeList(userId, role, updated);
    return updated;
  }

  async markAllAsRead(
    userId: string,
    role: 'buyer' | 'seller'
  ): Promise<AppNotification[]> {
    await delay(100);
    const updated = readList(userId, role).map((n) => ({ ...n, read: true }));
    writeList(userId, role, updated);
    return updated;
  }
}

export const notificationService: NotificationServiceInterface =
  new MockNotificationService();
