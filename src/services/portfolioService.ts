export type PortfolioPlatform = 'GitHub' | 'Behance' | 'Dribbble';

export type PortfolioVerificationStatus =
  | 'Unverified'
  | 'Pending'
  | 'Verified'
  | 'Failed';

export interface PortfolioRecord {
  userId: string;
  platform: PortfolioPlatform;
  url: string;
  ownershipCode: string;
  status: PortfolioVerificationStatus;
  updatedAt: string;
  isSimulated: true;
}

const PORTFOLIO_KEY = 'meio_termo_demo_portfolios';
const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));

function readPortfolios(): Record<string, PortfolioRecord> {
  try {
    const raw = localStorage.getItem(PORTFOLIO_KEY);
    return raw ? (JSON.parse(raw) as Record<string, PortfolioRecord>) : {};
  } catch {
    return {};
  }
}

function writePortfolios(map: Record<string, PortfolioRecord>): void {
  localStorage.setItem(PORTFOLIO_KEY, JSON.stringify(map));
}

/**
 * Simulated portfolio ownership verification service.
 * Replace with POST /portfolio/verify and GET /portfolio/verify/:id.
 */
export const portfolioService = {
  async getPortfolio(userId: string): Promise<PortfolioRecord | null> {
    await delay(100);
    return readPortfolios()[userId] ?? null;
  },

  async startVerification(
    userId: string,
    platform: PortfolioPlatform,
    url: string
  ): Promise<PortfolioRecord> {
    await delay();
    const record: PortfolioRecord = {
      userId,
      platform,
      url: url.trim(),
      ownershipCode: `MT-VERIFY-${userId.slice(0, 6).toUpperCase()}`,
      status: 'Pending',
      updatedAt: new Date().toISOString(),
      isSimulated: true,
    };
    const map = readPortfolios();
    map[userId] = record;
    writePortfolios(map);
    return record;
  },

  async completeVerification(
    userId: string,
    succeed: boolean
  ): Promise<PortfolioRecord | null> {
    await delay();
    const map = readPortfolios();
    const existing = map[userId];
    if (!existing) return null;
    const updated: PortfolioRecord = {
      ...existing,
      status: succeed ? 'Verified' : 'Failed',
      updatedAt: new Date().toISOString(),
    };
    map[userId] = updated;
    writePortfolios(map);
    return updated;
  },
};
