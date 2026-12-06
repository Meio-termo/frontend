import type {
  DealDispute,
  DealMessage,
  DealRecord,
  DeliverableItem,
  DisputeCategory,
} from '../types/deal';

const DEALS_KEY = 'meio_termo_demo_deals';

const INITIAL_DEALS: DealRecord[] = [
  {
    id: 'deal-201',
    title: 'Dedicated Cloud Infrastructure Setup',
    category: 'Enterprise Software',
    outcome: 'matched',
    settlementPrice: 18500,
    escrowStatus: 'Funded (Demo)',
    winningParty: 'Solstice Cloud Partners',
    summary:
      'Confidential bids overlapped within the acceptable settlement band. Escrow has been funded in demo mode.',
    buyerName: 'Alex Rivera',
    buyerEmail: 'alex@company.com',
    sellerName: 'Solstice Cloud Partners',
    sellerEmail: 'settlements@solsticecloud.demo',
    deliveryDeadline: '2026-12-28',
    currentStageIndex: 3, // Delivery pending
    messages: [
      {
        id: 'msg-1',
        senderRole: 'seller',
        senderName: 'Solstice Cloud Partners',
        text: 'Welcome to the Deal Room. We have received the match confirmation and are preparing the IaC templates.',
        timestamp: '2026-12-04T10:15:00.000Z',
      },
      {
        id: 'msg-2',
        senderRole: 'buyer',
        senderName: 'Alex Rivera',
        text: 'Great, please share the staging environment checklist once ready.',
        timestamp: '2026-12-04T11:02:00.000Z',
      },
    ],
    isDemo: true,
  },
  {
    id: 'deal-202',
    title: 'ISO-Certified Cold Chain Fulfillment',
    category: 'Logistics & Supply',
    outcome: 'no_match',
    settlementPrice: null,
    escrowStatus: 'Unlocked / Refunded (Demo)',
    winningParty: null,
    summary:
      'The confidential buyer and seller price bands did not overlap. No agreement was formed.',
    buyerName: 'Alex Rivera',
    buyerEmail: 'alex@company.com',
    sellerName: 'Meridian Freight Co.',
    sellerEmail: 'ops@meridianfreight.demo',
    deliveryDeadline: '2026-12-20',
    currentStageIndex: 0,
    messages: [],
    isDemo: true,
  },
];

const delay = (ms = 200) => new Promise((resolve) => setTimeout(resolve, ms));

function readDeals(): DealRecord[] {
  try {
    const raw = localStorage.getItem(DEALS_KEY);
    return raw ? (JSON.parse(raw) as DealRecord[]) : INITIAL_DEALS;
  } catch {
    return INITIAL_DEALS;
  }
}

function writeDeals(deals: DealRecord[]): void {
  localStorage.setItem(DEALS_KEY, JSON.stringify(deals));
}

function updateDeal(
  id: string,
  updater: (deal: DealRecord) => DealRecord
): DealRecord {
  const deals = readDeals();
  const index = deals.findIndex((d) => d.id === id);
  if (index === -1) {
    throw new Error('Deal not found.');
  }
  const updated = updater(deals[index]);
  deals[index] = updated;
  writeDeals(deals);
  return updated;
}

export const dealService = {
  async getDeals(): Promise<DealRecord[]> {
    await delay();
    return readDeals();
  },

  async getDealById(id: string): Promise<DealRecord | null> {
    await delay();
    return readDeals().find((d) => d.id === id) ?? null;
  },

  async createNegotiationFromListing(params: {
    title: string;
    category: string;
    buyerName: string;
    buyerEmail: string;
    sellerName: string;
  }): Promise<DealRecord> {
    await delay(250);
    const deals = readDeals();
    const newDeal: DealRecord = {
      id: `deal-${Date.now()}`,
      title: params.title,
      category: params.category,
      outcome: 'matched',
      settlementPrice: 15000,
      escrowStatus: 'Funded (Demo)',
      winningParty: params.sellerName,
      summary:
        'Simulated confidential bid match succeeded. Only the final settlement price is disclosed.',
      buyerName: params.buyerName,
      buyerEmail: params.buyerEmail,
      sellerName: params.sellerName,
      sellerEmail: 'seller@meiotermo.demo',
      deliveryDeadline: '2026-12-30',
      currentStageIndex: 3,
      messages: [],
      isDemo: true,
    };
    writeDeals([newDeal, ...deals]);
    return newDeal;
  },

  async advanceStage(id: string): Promise<DealRecord> {
    await delay(250);
    return updateDeal(id, (deal) => {
      const nextIndex = Math.min(deal.currentStageIndex + 1, 6);
      return {
        ...deal,
        currentStageIndex: nextIndex,
        escrowStatus: nextIndex === 6 ? 'Released (Demo)' : deal.escrowStatus,
      };
    });
  },

  async sendMessage(
    id: string,
    senderRole: 'buyer' | 'seller',
    senderName: string,
    text: string
  ): Promise<DealRecord> {
    await delay(150);
    return updateDeal(id, (deal) => {
      const msg: DealMessage = {
        id: `msg-${Date.now()}`,
        senderRole,
        senderName,
        text: text.trim(),
        timestamp: new Date().toISOString(),
      };
      return {
        ...deal,
        messages: [...deal.messages, msg],
      };
    });
  },

  async submitDelivery(
    id: string,
    description: string,
    items: DeliverableItem[]
  ): Promise<DealRecord> {
    await delay(300);
    const now = new Date();
    const inspectionEnd = new Date(now.getTime() + 48 * 60 * 60 * 1000);
    return updateDeal(id, (deal) => ({
      ...deal,
      currentStageIndex: 5, // Inspection pending
      inspectionDeadline: inspectionEnd.toISOString(),
      delivery: {
        description: description.trim(),
        items,
        submittedAt: now.toISOString(),
      },
    }));
  },

  async approveDelivery(id: string): Promise<DealRecord> {
    await delay(300);
    return updateDeal(id, (deal) => ({
      ...deal,
      currentStageIndex: 6, // Transaction completed
      escrowStatus: 'Released (Demo)',
    }));
  },

  async autoReleaseDelivery(id: string): Promise<DealRecord> {
    await delay(300);
    return updateDeal(id, (deal) => ({
      ...deal,
      currentStageIndex: 6,
      escrowStatus: 'Auto-Released (Demo)',
    }));
  },

  async requestCorrection(id: string, reason: string): Promise<DealRecord> {
    await delay(250);
    return updateDeal(id, (deal) => ({
      ...deal,
      currentStageIndex: 3, // Back to Delivery pending
      delivery: deal.delivery
        ? { ...deal.delivery, correctionReason: reason.trim() }
        : undefined,
    }));
  },

  async extendInspection(id: string): Promise<DealRecord> {
    await delay(200);
    return updateDeal(id, (deal) => {
      if (deal.inspectionExtended) return deal;
      const base = deal.inspectionDeadline
        ? new Date(deal.inspectionDeadline)
        : new Date();
      const extended = new Date(base.getTime() + 48 * 60 * 60 * 1000);
      return {
        ...deal,
        inspectionDeadline: extended.toISOString(),
        inspectionExtended: true,
      };
    });
  },

  async cancelLateDelivery(id: string): Promise<DealRecord> {
    await delay(300);
    return updateDeal(id, (deal) => ({
      ...deal,
      escrowStatus: 'Cancelled - Late Delivery (Demo)',
    }));
  },

  async raiseDispute(
    id: string,
    category: DisputeCategory,
    description: string,
    buyerName: string,
    fileName?: string
  ): Promise<DealRecord> {
    await delay(300);
    return updateDeal(id, (deal) => {
      const dispute: DealDispute = {
        id: `dsp-${Date.now()}`,
        category,
        description: description.trim(),
        status: 'Open - Awaiting Response',
        createdAt: new Date().toISOString(),
        evidence: [
          {
            id: `ev-${Date.now()}`,
            submittedByRole: 'buyer',
            submittedByName: buyerName,
            note: description.trim(),
            fileName,
            submittedAt: new Date().toISOString(),
          },
        ],
      };
      return {
        ...deal,
        escrowStatus: 'Dispute Hold (Demo)',
        dispute,
      };
    });
  },

  async addDisputeEvidence(
    id: string,
    role: 'buyer' | 'seller',
    name: string,
    note: string,
    fileName?: string
  ): Promise<DealRecord> {
    await delay(200);
    return updateDeal(id, (deal) => {
      if (!deal.dispute) return deal;
      return {
        ...deal,
        dispute: {
          ...deal.dispute,
          status: 'Under Neutral Review',
          evidence: [
            ...deal.dispute.evidence,
            {
              id: `ev-${Date.now()}`,
              submittedByRole: role,
              submittedByName: name,
              note: note.trim(),
              fileName,
              submittedAt: new Date().toISOString(),
            },
          ],
        },
      };
    });
  },

  async simulateNeutralDecision(
    id: string,
    summary: string,
    buyerAllocation: string,
    sellerAllocation: string
  ): Promise<DealRecord> {
    await delay(300);
    return updateDeal(id, (deal) => {
      if (!deal.dispute) return deal;
      return {
        ...deal,
        escrowStatus: 'Released (Demo)',
        currentStageIndex: 6,
        dispute: {
          ...deal.dispute,
          status: 'Resolved (Demo)',
          reviewerDecision: {
            summary,
            buyerAllocation,
            sellerAllocation,
            decidedAt: new Date().toISOString(),
          },
        },
      };
    });
  },
};
