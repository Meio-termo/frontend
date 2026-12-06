export type MatchOutcome = 'matched' | 'no_match';

export type DealStage =
  | 'Match confirmed'
  | 'Escrow funded'
  | 'Private communication opened'
  | 'Delivery pending'
  | 'Delivery submitted'
  | 'Inspection pending'
  | 'Transaction completed';

export const DEAL_STAGES: DealStage[] = [
  'Match confirmed',
  'Escrow funded',
  'Private communication opened',
  'Delivery pending',
  'Delivery submitted',
  'Inspection pending',
  'Transaction completed',
];

export interface DealMessage {
  id: string;
  senderRole: 'buyer' | 'seller';
  senderName: string;
  text: string;
  timestamp: string;
}

export interface DeliverableItem {
  id: string;
  name: string;
  url?: string;
  type: 'file' | 'link';
}

export interface DeliverySubmission {
  description: string;
  items: DeliverableItem[];
  submittedAt: string;
  correctionReason?: string;
}

export type DisputeCategory =
  | 'Incomplete work'
  | 'Missed deadline'
  | 'Quality disagreement'
  | 'Non-delivery'
  | 'Other';

export interface DisputeEvidence {
  id: string;
  submittedByRole: 'buyer' | 'seller';
  submittedByName: string;
  note: string;
  fileName?: string;
  submittedAt: string;
}

export interface DealDispute {
  id: string;
  category: DisputeCategory;
  description: string;
  status: 'Open - Awaiting Response' | 'Under Neutral Review' | 'Resolved (Demo)';
  createdAt: string;
  evidence: DisputeEvidence[];
  reviewerDecision?: {
    summary: string;
    buyerAllocation: string;
    sellerAllocation: string;
    decidedAt: string;
  };
}

export interface DealRecord {
  id: string;
  title: string;
  category: string;
  outcome: MatchOutcome;
  settlementPrice: number | null;
  escrowStatus:
    | 'Funded (Demo)'
    | 'Unlocked / Refunded (Demo)'
    | 'Released (Demo)'
    | 'Auto-Released (Demo)'
    | 'Cancelled - Late Delivery (Demo)'
    | 'Dispute Hold (Demo)';
  winningParty: string | null;
  summary: string;
  buyerName: string;
  buyerEmail: string;
  sellerName: string;
  sellerEmail: string;
  deliveryDeadline: string;
  currentStageIndex: number; // 0..6 for DEAL_STAGES
  messages: DealMessage[];
  delivery?: DeliverySubmission;
  inspectionDeadline?: string;
  inspectionExtended?: boolean;
  dispute?: DealDispute;
  isDemo: true;
}
