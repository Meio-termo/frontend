import type {
  AgentMessage,
  AgentProposal,
  AgentServiceInterface,
  AgentSessionKeyServiceInterface,
  AgentSessionPermission,
} from '../types/agent';

const delay = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms));

const demoProposals = new Map<string, AgentProposal>();

/**
 * Demo Agent service abstraction.
 * Replace with POST /agent/messages and GET /agent/proposals/:id (I9)
 * when the Agent team API is connected.
 * Never send or store secret price fields.
 */
class MockAgentService implements AgentServiceInterface {
  async sendMessage(
    prompt: string,
    userRole: 'buyer' | 'seller' | null
  ): Promise<AgentMessage> {
    await delay();
    const q = prompt.trim().toLowerCase();
    const now = new Date().toISOString();

    let proposal: AgentProposal | undefined;
    let text =
      'Demo Agent: I can help you draft a listing, prepare a bid, submit a deliverable, or report a problem. Secret prices are always entered by you directly on the confirmation screen.';

    if (q.includes('listing') || q.includes('sell')) {
      proposal = {
        id: `prop-${Date.now()}`,
        type: 'create_listing',
        title: 'Draft New Listing',
        summary:
          'Prepare a new Enterprise Software listing with a 24-hour bidding window.',
        reason:
          'You asked to create a listing. You will enter your secret minimum price yourself on the form.',
        targetRoute: '/dashboard/listings/new',
        prefill: {
          title: 'Cloud Infrastructure Setup',
          category: 'Enterprise Software',
          deliveryTimeline: '3 weeks',
        },
      };
      text =
        'Demo Agent: I drafted a listing proposal for you. Click Review & Confirm to inspect the fields and enter your secret minimum price.';
    } else if (q.includes('bid') || q.includes('buy')) {
      proposal = {
        id: `prop-${Date.now()}`,
        type: 'place_bid',
        title: 'Prepare Sealed Bid',
        summary:
          'Open the sealed bid form for Dedicated Cloud Infrastructure Setup.',
        reason:
          'You asked to place a bid. You must personally enter your secret maximum price and confirm binding terms.',
        targetRoute: '/l/mkt-101/bid',
      };
      text =
        'Demo Agent: I prepared the bid entry screen. Review & Confirm to enter your secret maximum price.';
    } else if (q.includes('deliver') || q.includes('submit')) {
      proposal = {
        id: `prop-${Date.now()}`,
        type: 'submit_deliverable',
        title: 'Submit Deliverable',
        summary: 'Open Deal Room deal-201 to submit your deliverable.',
        reason:
          'Deliverables are submitted directly in the Deal Room with your files or links.',
        targetRoute: '/dashboard/deal-room/deal-201',
      };
      text =
        'Demo Agent: Here is a shortcut to your active Deal Room to submit deliverables.';
    } else if (q.includes('report') || q.includes('problem') || q.includes('issue')) {
      proposal = {
        id: `prop-${Date.now()}`,
        type: 'report_problem',
        title: 'Report a Problem',
        summary: 'Open the support ticket form to report an issue.',
        reason:
          'Support tickets attach your context and let you track resolution.',
        targetRoute: '/support/new',
      };
      text =
        'Demo Agent: I prepared a support report link. Click Review & Confirm to describe the issue.';
    } else if (userRole === 'seller') {
      text =
        'Demo Agent (Seller): Ask me to "create a listing", "submit a deliverable", or "report a problem".';
    } else if (userRole === 'buyer') {
      text =
        'Demo Agent (Buyer): Ask me to "place a bid" or "report a problem".';
    }

    if (proposal) {
      demoProposals.set(proposal.id, proposal);
    }

    return {
      id: `amsg-${Date.now()}`,
      sender: 'agent',
      text,
      timestamp: now,
      proposal,
      isDemo: true,
    };
  }

  async getProposalById(id: string): Promise<AgentProposal | null> {
    await delay(100);
    return demoProposals.get(id) ?? null;
  }
}

export const agentService: AgentServiceInterface = new MockAgentService();

const SESSION_KEYS_STORAGE = 'meio_termo_demo_agent_session_keys';

function readSessionKeys(): Record<string, AgentSessionPermission> {
  try {
    const raw = localStorage.getItem(SESSION_KEYS_STORAGE);
    return raw ? (JSON.parse(raw) as Record<string, AgentSessionPermission>) : {};
  } catch {
    return {};
  }
}

function writeSessionKeys(map: Record<string, AgentSessionPermission>): void {
  localStorage.setItem(SESSION_KEYS_STORAGE, JSON.stringify(map));
}

/**
 * Demo session-key service abstraction.
 * Replace with ZeroDev session-key signing (I5) +
 * POST /agent/session-keys and DELETE /agent/session-keys/:id (I9).
 */
class MockAgentSessionKeyService implements AgentSessionKeyServiceInterface {
  async getPermission(userId: string): Promise<AgentSessionPermission> {
    await delay(150);
    const map = readSessionKeys();
    const existing = map[userId];
    if (!existing) {
      return {
        id: 'none',
        userId,
        contractLabel: 'DealEscrow (Demo Contract)',
        allowedFunction: 'submitDeliverable',
        status: 'Not Approved',
        isSimulated: true,
      };
    }

    if (
      existing.status === 'Active' &&
      existing.expiresAt &&
      Date.now() > new Date(existing.expiresAt).getTime()
    ) {
      const expired: AgentSessionPermission = {
        ...existing,
        status: 'Expired',
      };
      map[userId] = expired;
      writeSessionKeys(map);
      return expired;
    }

    return existing;
  }

  async approvePermission(
    userId: string,
    expiryDays: number
  ): Promise<AgentSessionPermission> {
    await delay(250);
    const clampedDays = Math.min(Math.max(expiryDays, 1), 7);
    const now = new Date();
    const expiresAt = new Date(
      now.getTime() + clampedDays * 24 * 60 * 60 * 1000
    );

    const permission: AgentSessionPermission = {
      id: `skey-demo-${Date.now()}`,
      userId,
      contractLabel: 'DealEscrow (Demo Contract)',
      allowedFunction: 'submitDeliverable',
      status: 'Active',
      approvedAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
      isSimulated: true,
    };

    const map = readSessionKeys();
    map[userId] = permission;
    writeSessionKeys(map);
    return permission;
  }

  async revokePermission(
    _id: string,
    userId: string
  ): Promise<AgentSessionPermission> {
    await delay(200);
    const map = readSessionKeys();
    const existing = map[userId];
    const revoked: AgentSessionPermission = {
      ...(existing ?? {
        id: `skey-demo-${Date.now()}`,
        userId,
        contractLabel: 'DealEscrow (Demo Contract)',
        allowedFunction: 'submitDeliverable',
        isSimulated: true,
      }),
      status: 'Revoked',
    };
    map[userId] = revoked;
    writeSessionKeys(map);
    return revoked;
  }
}

export const agentSessionKeyService: AgentSessionKeyServiceInterface =
  new MockAgentSessionKeyService();
