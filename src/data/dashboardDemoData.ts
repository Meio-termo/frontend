import type {
  ActivityItem,
  BuyingRequirement,
  SellerListing,
  SuggestedCounterparty,
  SuggestedOpportunity,
} from '../types/dashboard';

/**
 * Demo datasets for Buyer and Seller dashboards.
 * Replace with API calls when backend endpoints are ready.
 */

export const BUYER_DEMO_ACTIVITY: ActivityItem[] = [
  {
    id: 'neg-101',
    title: 'Enterprise SaaS Annual License',
    counterparty: 'Northstar Systems Ltd.',
    amount: '$24,500',
    status: 'Action Required',
    updatedAt: '2 hours ago',
  },
  {
    id: 'neg-102',
    title: 'Custom Packaging Batch #408',
    counterparty: 'Veridian Printworks',
    amount: '$8,200',
    status: 'In Review',
    updatedAt: 'Yesterday',
  },
  {
    id: 'neg-103',
    title: 'Q4 Security Audit Retainer',
    counterparty: 'Aegis Advisory',
    amount: '$15,000',
    status: 'Settled',
    updatedAt: '3 days ago',
  },
];

export const BUYER_DEMO_REQUIREMENTS: BuyingRequirement[] = [
  {
    id: 'req-201',
    title: 'ISO-Certified Cold Chain Logistics',
    budget: '$18,000 – $22,000',
    timeline: 'Within 30 days',
    responses: 4,
    status: 'Open',
  },
  {
    id: 'req-202',
    title: 'B2B Payment Gateway Integration',
    budget: '$12,000',
    timeline: '6 weeks',
    responses: 2,
    status: 'Shortlisting',
  },
];

export const SUGGESTED_SELLERS: SuggestedCounterparty[] = [
  {
    id: 'sel-1',
    name: 'Kestrel Industrial Supply',
    category: 'Manufacturing & Logistics',
    rating: '4.9',
    completedDeals: 42,
  },
  {
    id: 'sel-2',
    name: 'Solstice Cloud Partners',
    category: 'Enterprise Software',
    rating: '4.8',
    completedDeals: 29,
  },
  {
    id: 'sel-3',
    name: 'Meridian Freight Co.',
    category: 'Cross-Border Fulfillment',
    rating: '4.9',
    completedDeals: 61,
  },
];

export const SELLER_DEMO_LISTINGS: SellerListing[] = [
  {
    id: 'lst-301',
    title: 'Dedicated Cloud Infrastructure Setup',
    priceRange: '$14,000 – $28,000',
    deliveryWindow: '4 weeks',
    inquiries: 5,
    status: 'Active',
  },
  {
    id: 'lst-302',
    title: 'Compliance & SOC2 Readiness Package',
    priceRange: '$9,500',
    deliveryWindow: '3 weeks',
    inquiries: 3,
    status: 'Active',
  },
];

export const SELLER_DEMO_ACTIVITY: ActivityItem[] = [
  {
    id: 's-neg-1',
    title: 'Dedicated Cloud Infrastructure Setup',
    counterparty: 'Halcyon Retail Group',
    amount: '$21,000',
    status: 'In Review',
    updatedAt: '1 hour ago',
  },
  {
    id: 's-neg-2',
    title: 'SOC2 Readiness Package',
    counterparty: 'Lumen HealthTech',
    amount: '$9,500',
    status: 'Action Required',
    updatedAt: '5 hours ago',
  },
  {
    id: 's-neg-3',
    title: 'API Migration & Hardening',
    counterparty: 'Vanguard FinOps',
    amount: '$16,400',
    status: 'Settled',
    updatedAt: '4 days ago',
  },
];

export const SUGGESTED_OPPORTUNITIES: SuggestedOpportunity[] = [
  {
    id: 'opp-1',
    title: 'Multi-Region ERP Data Migration',
    buyerName: 'Crestline Holdings',
    budget: '$32,000',
    deadline: 'Dec 28',
  },
  {
    id: 'opp-2',
    title: 'Annual Vendor Risk Assessment',
    buyerName: 'Boreal Capital',
    budget: '$11,500',
    deadline: 'Jan 10',
  },
];
