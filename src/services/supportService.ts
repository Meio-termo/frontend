import type {
  CreateSupportTicketInput,
  SupportMessage,
  SupportTicket,
} from '../types/support';

const TICKETS_KEY = 'meio_termo_demo_support_tickets';

const delay = (ms = 200) => new Promise((resolve) => setTimeout(resolve, ms));

function readTickets(): SupportTicket[] {
  try {
    const raw = localStorage.getItem(TICKETS_KEY);
    return raw ? (JSON.parse(raw) as SupportTicket[]) : [];
  } catch {
    return [];
  }
}

function writeTickets(tickets: SupportTicket[]): void {
  localStorage.setItem(TICKETS_KEY, JSON.stringify(tickets));
}

export const supportService = {
  async getTicketsForUser(userId: string): Promise<SupportTicket[]> {
    await delay();
    return readTickets().filter((t) => t.userId === userId);
  },

  async getTicketById(id: string): Promise<SupportTicket | null> {
    await delay();
    return readTickets().find((t) => t.id === id) ?? null;
  },

  async createTicket(input: CreateSupportTicketInput): Promise<SupportTicket> {
    await delay(250);
    const now = new Date().toISOString();
    const ticket: SupportTicket = {
      id: `TKT-${Date.now().toString().slice(-6)}`,
      ...input,
      description: input.description.trim(),
      status: 'Open (Demo)',
      createdAt: now,
      messages: [
        {
          id: `smsg-${Date.now()}`,
          senderName: 'Meio-Termo Support (Demo)',
          senderRole: 'support',
          text: 'Your report has been logged in demo mode. In production, the on-chain timeline and evidence pack are attached automatically.',
          timestamp: now,
        },
      ],
      isDemo: true,
    };
    const all = readTickets();
    writeTickets([ticket, ...all]);
    return ticket;
  },

  async addReply(
    id: string,
    senderName: string,
    senderRole: 'buyer' | 'seller',
    text: string
  ): Promise<SupportTicket> {
    await delay(150);
    const all = readTickets();
    const index = all.findIndex((t) => t.id === id);
    if (index === -1) {
      throw new Error('Ticket not found.');
    }
    const reply: SupportMessage = {
      id: `smsg-${Date.now()}`,
      senderName,
      senderRole,
      text: text.trim(),
      timestamp: new Date().toISOString(),
    };
    const updated: SupportTicket = {
      ...all[index],
      status: 'Under Review (Demo)',
      messages: [...all[index].messages, reply],
    };
    all[index] = updated;
    writeTickets(all);
    return updated;
  },
};
