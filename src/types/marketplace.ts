export type ListingCategory =
  | 'Enterprise Software'
  | 'Logistics & Supply'
  | 'Compliance & Advisory'
  | 'Design & Engineering'
  | 'Manufacturing';

export type ListingStatus = 'Active' | 'Paused';

export interface MarketplaceListing {
  id: string;
  title: string;
  description: string;
  category: ListingCategory;
  sellerId: string;
  sellerName: string;
  deliveryTimeline: string;
  status: ListingStatus;
  images: string[];
  createdAt: string;
}

export interface CreateListingInput {
  title: string;
  description: string;
  category: ListingCategory;
  deliveryTimeline: string;
  images: string[];
  status?: ListingStatus;
}
