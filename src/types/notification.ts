export type NotificationCategory =
  | 'New bid received'
  | 'Match found'
  | 'No deal'
  | 'Escrow status'
  | 'Deliverable submitted'
  | 'Inspection reminder'
  | 'Correction requested'
  | 'Dispute update'
  | 'Deal completed'
  | 'Support update'
  | 'Agent permission expiry';

export interface AppNotification {
  id: string;
  userId: string;
  userRole: 'buyer' | 'seller';
  category: NotificationCategory;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  targetRoute: string;
  isDemo: true;
}

export interface NotificationServiceInterface {
  getNotifications(
    userId: string,
    role: 'buyer' | 'seller'
  ): Promise<AppNotification[]>;
  markAsRead(
    userId: string,
    role: 'buyer' | 'seller',
    notificationId: string
  ): Promise<AppNotification[]>;
  markAllAsRead(
    userId: string,
    role: 'buyer' | 'seller'
  ): Promise<AppNotification[]>;
}
