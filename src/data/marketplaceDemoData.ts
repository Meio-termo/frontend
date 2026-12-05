import type { ListingCategory, MarketplaceListing } from '../types/marketplace';

export const LISTING_CATEGORIES: ListingCategory[] = [
  'Enterprise Software',
  'Logistics & Supply',
  'Compliance & Advisory',
  'Design & Engineering',
  'Manufacturing',
];

export const INITIAL_MARKETPLACE_LISTINGS: MarketplaceListing[] = [
  {
    id: 'mkt-101',
    title: 'Dedicated Cloud Infrastructure Setup',
    description:
      'End-to-end provisioning of isolated multi-region cloud environments with automated failover, IaC templates, and handover documentation.',
    category: 'Enterprise Software',
    sellerId: 'seller-demo-1',
    sellerName: 'Solstice Cloud Partners',
    deliveryTimeline: '4 weeks',
    status: 'Active',
    images: [
      'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=80',
    ],
    createdAt: '2026-11-28T10:00:00.000Z',
  },
  {
    id: 'mkt-102',
    title: 'SOC2 Type II Readiness & Audit Prep',
    description:
      'Comprehensive gap assessment, policy drafting, and evidence collection workflows tailored for B2B fintech and SaaS teams.',
    category: 'Compliance & Advisory',
    sellerId: 'seller-demo-2',
    sellerName: 'Aegis Advisory',
    deliveryTimeline: '3 weeks',
    status: 'Active',
    images: [
      'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=900&q=80',
    ],
    createdAt: '2026-11-30T14:30:00.000Z',
  },
  {
    id: 'mkt-103',
    title: 'ISO-Certified Cold Chain Fulfillment',
    description:
      'Temperature-controlled regional freight and warehousing with real-time telemetry checkpoints and milestone-verified delivery.',
    category: 'Logistics & Supply',
    sellerId: 'seller-demo-3',
    sellerName: 'Meridian Freight Co.',
    deliveryTimeline: '2 weeks',
    status: 'Active',
    images: [
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=900&q=80',
    ],
    createdAt: '2026-12-01T09:15:00.000Z',
  },
  {
    id: 'mkt-104',
    title: 'Custom Packaging & Sustainable Print Run',
    description:
      'High-volume FSC-certified packaging production with pre-press proofing, structural dielines, and quality inspection.',
    category: 'Manufacturing',
    sellerId: 'seller-demo-4',
    sellerName: 'Veridian Printworks',
    deliveryTimeline: '5 weeks',
    status: 'Active',
    images: [
      'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=900&q=80',
    ],
    createdAt: '2026-12-02T11:45:00.000Z',
  },
];
