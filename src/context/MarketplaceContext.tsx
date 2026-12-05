import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { INITIAL_MARKETPLACE_LISTINGS } from '../data/marketplaceDemoData';
import type {
  CreateListingInput,
  MarketplaceListing,
} from '../types/marketplace';
import { useAuth } from './AuthContext';

const STORAGE_KEY = 'meio_termo_marketplace_listings';

interface MarketplaceContextValue {
  listings: MarketplaceListing[];
  getListingById: (id: string) => MarketplaceListing | undefined;
  createListing: (input: CreateListingInput) => MarketplaceListing;
  updateListing: (id: string, input: Partial<CreateListingInput>) => void;
  deleteListing: (id: string) => void;
}

const MarketplaceContext = createContext<MarketplaceContextValue | undefined>(
  undefined
);

function loadInitialListings(): MarketplaceListing[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as MarketplaceListing[];
    }
  } catch {
    // fallback to demo data
  }
  return INITIAL_MARKETPLACE_LISTINGS;
}

export function MarketplaceProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [listings, setListings] = useState<MarketplaceListing[]>(
    loadInitialListings
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(listings));
    } catch {
      // ignore storage quota errors
    }
  }, [listings]);

  const getListingById = useCallback(
    (id: string) => listings.find((item) => item.id === id),
    [listings]
  );

  const createListing = useCallback(
    (input: CreateListingInput): MarketplaceListing => {
      if (!user || user.role !== 'seller') {
        throw new Error('Only sellers can create listings.');
      }

      const newListing: MarketplaceListing = {
        id: `mkt-${Date.now()}`,
        title: input.title.trim(),
        description: input.description.trim(),
        category: input.category,
        sellerId: user.id,
        sellerName: user.name,
        deliveryTimeline: input.deliveryTimeline.trim(),
        status: input.status ?? 'Active',
        images: input.images,
        createdAt: new Date().toISOString(),
      };

      setListings((prev) => [newListing, ...prev]);
      return newListing;
    },
    [user]
  );

  const updateListing = useCallback(
    (id: string, input: Partial<CreateListingInput>) => {
      setListings((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                ...input,
                title: input.title !== undefined ? input.title.trim() : item.title,
                description:
                  input.description !== undefined
                    ? input.description.trim()
                    : item.description,
                deliveryTimeline:
                  input.deliveryTimeline !== undefined
                    ? input.deliveryTimeline.trim()
                    : item.deliveryTimeline,
              }
            : item
        )
      );
    },
    []
  );

  const deleteListing = useCallback((id: string) => {
    setListings((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const value = useMemo<MarketplaceContextValue>(
    () => ({
      listings,
      getListingById,
      createListing,
      updateListing,
      deleteListing,
    }),
    [listings, getListingById, createListing, updateListing, deleteListing]
  );

  return (
    <MarketplaceContext.Provider value={value}>
      {children}
    </MarketplaceContext.Provider>
  );
}

export function useMarketplace(): MarketplaceContextValue {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) {
    throw new Error('useMarketplace must be used within a MarketplaceProvider');
  }
  return ctx;
}
