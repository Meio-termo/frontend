export interface MonthlyActivityPoint {
  month: string;
  deals: number;
  volumeUsdg: number;
}

export interface PublicMetrics {
  totalListings: number;
  completedDeals: number;
  activeUsers: number;
  matchRatePercent: number;
  totalSettledUsdg: number;
  monthlyTrend: MonthlyActivityPoint[];
  isDemo: true;
}

const delay = (ms = 200) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Public metrics service abstraction.
 * Replace with GET /stats/public when the backend endpoint is available.
 */
export const metricsService = {
  async getPublicMetrics(): Promise<PublicMetrics> {
    await delay();
    return {
      totalListings: 48,
      completedDeals: 19,
      activeUsers: 64,
      matchRatePercent: 68,
      totalSettledUsdg: 237000,
      monthlyTrend: [
        { month: 'Sep', deals: 3, volumeUsdg: 34000 },
        { month: 'Oct', deals: 5, volumeUsdg: 58000 },
        { month: 'Nov', deals: 6, volumeUsdg: 79000 },
        { month: 'Dec', deals: 5, volumeUsdg: 66000 },
      ],
      isDemo: true,
    };
  },
};
