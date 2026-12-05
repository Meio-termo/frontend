export interface DashboardMetric {
  label: string;
  value: string | number;
  subtext: string;
}

export interface ActivityItem {
  id: string;
  title: string;
  counterparty: string;
  amount: string;
  status: 'In Review' | 'Action Required' | 'Settled' | 'Draft';
  updatedAt: string;
}

export interface BuyingRequirement {
  id: string;
  title: string;
  budget: string;
  timeline: string;
  responses: number;
  status: 'Open' | 'Shortlisting';
}

export interface SellerListing {
  id: string;
  title: string;
  priceRange: string;
  deliveryWindow: string;
  inquiries: number;
  status: 'Active' | 'Paused';
}

export interface SuggestedCounterparty {
  id: string;
  name: string;
  category: string;
  rating: string;
  completedDeals: number;
}

export interface SuggestedOpportunity {
  id: string;
  title: string;
  buyerName: string;
  budget: string;
  deadline: string;
}
