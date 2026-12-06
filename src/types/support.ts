export type SupportCategory =
  | 'Non-delivery'
  | 'Wrong or poor work'
  | 'Harassment'
  | 'Asked to pay outside the app'
  | 'Suspected scam'
  | 'Hacked account'
  | 'Other';

export const SUPPORT_CATEGORIES: SupportCategory[] = [
  'Non-delivery',
  'Wrong or poor work',
  'Harassment',
  'Asked to pay outside the app',
  'Suspected scam',
  'Hacked account',
  'Other',
];

export type SupportTargetType = 'listing' | 'deal' | 'profile' | 'general';

export type SupportTicketStatus = 'Open (Demo)' | 'Under Review (Demo)' | 'Resolved (Demo)';

export interface SupportMessage {
  id: string;
  senderName: string;
  senderRole: 'buyer' | 'seller' | 'support';
  text: string;
  timestamp: string;
}

export interface SupportTicket {
  id: string;
  userId: string;
  userName: string;
  userRole: 'buyer' | 'seller';
  category: SupportCategory;
  description: string;
  evidenceFiles: string[];
  targetType: SupportTargetType;
  targetId?: string;
  targetTitle?: string;
  status: SupportTicketStatus;
  createdAt: string;
  messages: SupportMessage[];
  isDemo: true;
}

export interface CreateSupportTicketInput {
  userId: string;
  userName: string;
  userRole: 'buyer' | 'seller';
  category: SupportCategory;
  description: string;
  evidenceFiles: string[];
  targetType: SupportTargetType;
  targetId?: string;
  targetTitle?: string;
}
