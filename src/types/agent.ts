export type AgentProposalType =
  | 'create_listing'
  | 'place_bid'
  | 'submit_deliverable'
  | 'report_problem';

export interface AgentProposal {
  id: string;
  type: AgentProposalType;
  title: string;
  summary: string;
  reason: string;
  targetRoute: string;
  /** Non-secret prefill fields only; never include secret prices. */
  prefill?: Record<string, string>;
}

export interface AgentMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: string;
  proposal?: AgentProposal;
  isDemo: true;
}

export interface AgentServiceInterface {
  sendMessage(
    prompt: string,
    userRole: 'buyer' | 'seller' | null
  ): Promise<AgentMessage>;
  getProposalById(id: string): Promise<AgentProposal | null>;
}

export type SessionPermissionStatus =
  | 'Not Approved'
  | 'Active'
  | 'Expired'
  | 'Revoked';

export interface AgentSessionPermission {
  id: string;
  userId: string;
  contractLabel: string;
  allowedFunction: 'submitDeliverable';
  status: SessionPermissionStatus;
  approvedAt?: string;
  expiresAt?: string;
  isSimulated: true;
}

export interface AgentSessionKeyServiceInterface {
  getPermission(userId: string): Promise<AgentSessionPermission>;
  approvePermission(
    userId: string,
    expiryDays: number
  ): Promise<AgentSessionPermission>;
  revokePermission(
    id: string,
    userId: string
  ): Promise<AgentSessionPermission>;
}
