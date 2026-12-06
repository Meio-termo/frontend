import type {
  AgentMessage,
  AgentProposal,
  AgentServiceInterface,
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
