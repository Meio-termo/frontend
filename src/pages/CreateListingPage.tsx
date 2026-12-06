import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  Eye,
  ImagePlus,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { EmptyState } from '../components/EmptyState';
import {
  SecretPriceInput,
  createDemoSealedHandle,
} from '../components/SecretPriceInput';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { LISTING_CATEGORIES } from '../data/marketplaceDemoData';
import type { ListingCategory, ListingStatus } from '../types/marketplace';

interface ListingFormErrors {
  title?: string;
  description?: string;
  deliveryTimeline?: string;
}

export function CreateListingPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { getListingById, createListing, updateListing } = useMarketplace();

  const existing = id ? getListingById(id) : undefined;
  const isEditing = Boolean(existing);

  const [title, setTitle] = useState(existing?.title ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [category, setCategory] = useState<ListingCategory>(
    existing?.category ?? LISTING_CATEGORIES[0]
  );
  const [deliveryTimeline, setDeliveryTimeline] = useState(
    existing?.deliveryTimeline ?? ''
  );
  const [status, setStatus] = useState<ListingStatus>(
    existing?.status ?? 'Active'
  );
  const [biddingWindow, setBiddingWindow] = useState<'12h' | '24h' | '48h'>('24h');
  const [valueBand, setValueBand] = useState('US$ 500 – US$ 2,500');
  const [secretMinimum, setSecretMinimum] = useState('');
  const [images, setImages] = useState<string[]>(existing?.images ?? []);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [errors, setErrors] = useState<ListingFormErrors>({});
  const [isPreview, setIsPreview] = useState(false);

  if (user && !user.isVerified) {
    return (
      <Navigate
        to="/verify"
        state={{ from: '/dashboard/listings/new' }}
        replace
      />
    );
  }

  if (user?.role !== 'seller') {
    return (
      <DashboardLayout>
        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
          <EmptyState
            icon={ShieldAlert}
            title="Seller access required"
            description="Only Seller accounts can create or manage marketplace listings."
            action={
              <Link
                to="/dashboard/marketplace"
                className="rounded-xl bg-olive px-4 py-2 text-xs font-semibold text-cream hover:bg-olive-secondary"
              >
                Browse Marketplace
              </Link>
            }
          />
        </div>
      </DashboardLayout>
    );
  }

  const validate = (): boolean => {
    const next: ListingFormErrors = {};
    if (!title.trim() || title.trim().length < 4) {
      next.title = 'Title must be at least 4 characters.';
    }
    if (!description.trim() || description.trim().length < 20) {
      next.description = 'Description must be at least 20 characters.';
    }
    if (!deliveryTimeline.trim()) {
      next.deliveryTimeline = 'Delivery timeline is required.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    setImages((prev) => [...prev, trimmed]);
    setImageUrlInput('');
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImages((prev) => [...prev, reader.result as string]);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    // Seal secret minimum in memory only and clear immediately (never stored in localStorage)
    if (secretMinimum) {
      createDemoSealedHandle();
      setSecretMinimum('');
    }

    if (isEditing && existing) {
      updateListing(existing.id, {
        title,
        description,
        category,
        deliveryTimeline,
        status,
        images,
      });
    } else {
      createListing({
        title,
        description,
        category,
        deliveryTimeline,
        status,
        images,
      });
    }

    navigate('/dashboard');
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 text-sm font-medium text-olive hover:text-olive-secondary"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
            <span>Back to Dashboard</span>
          </Link>

          <button
            type="button"
            onClick={() => {
              if (!isPreview && !validate()) return;
              setIsPreview((prev) => !prev);
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-beige bg-ivory px-4 py-2 text-xs font-semibold text-ink hover:border-sage-light"
          >
            <Eye className="h-4 w-4 text-olive" strokeWidth={1.5} />
            <span>{isPreview ? 'Back to Edit' : 'Preview Listing'}</span>
          </button>
        </div>

        {isPreview ? (
          <div className="overflow-hidden rounded-2xl border border-beige bg-ivory shadow-xs">
            {images.length > 0 && (
              <div className="grid gap-2 border-b border-beige bg-cream p-2 sm:grid-cols-2">
                {images.map((src, idx) => (
                  <img
                    key={`${src}-${idx}`}
                    src={src}
                    alt={`Preview ${idx + 1}`}
                    className={`w-full rounded-xl object-cover ${
                      images.length === 1 ? 'sm:col-span-2 h-64' : 'h-48'
                    }`}
                  />
                ))}
              </div>
            )}
            <div className="p-6 sm:p-8">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium tracking-widest text-olive uppercase">
                  {category}
                </span>
                <span className="rounded-full border border-sage-light/70 bg-cream px-3 py-1 text-xs font-medium text-olive">
                  {status}
                </span>
              </div>
              <h1 className="mt-3 text-2xl font-semibold text-ink">{title}</h1>
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-sage">
                <Clock className="h-3.5 w-3.5 text-olive" strokeWidth={1.5} />
                Delivery: {deliveryTimeline}
              </p>
              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-sage">
                {description}
              </p>

              <div className="mt-8 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsPreview(false)}
                  className="rounded-xl border border-beige bg-cream px-5 py-2.5 text-sm font-medium text-ink"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="rounded-xl bg-olive px-6 py-2.5 text-sm font-semibold text-cream hover:bg-olive-secondary"
                >
                  {isEditing ? 'Save Changes' : 'Publish Listing'}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs sm:p-8"
          >
            <h1 className="text-2xl font-semibold tracking-tight text-ink">
              {isEditing ? 'Edit Listing' : 'Create New Listing'}
            </h1>
            <p className="mt-1 text-sm text-sage">
              Publish a public service or capability listing. Private pricing
              limits are never shown publicly.
            </p>

            <div className="mt-6 space-y-5">
              <div>
                <label className="block text-xs font-medium text-ink">
                  Listing Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Dedicated Cloud Infrastructure Setup"
                  className="mt-1.5 w-full rounded-xl border border-beige bg-cream px-3.5 py-2.5 text-sm text-ink placeholder:text-sage/70 focus:border-olive focus:outline-none"
                />
                {errors.title && (
                  <p className="mt-1 text-xs text-rose-600">{errors.title}</p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-ink">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as ListingCategory)
                    }
                    className="mt-1.5 w-full rounded-xl border border-beige bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-olive focus:outline-none"
                  >
                    {LISTING_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink">
                    Delivery Timeline
                  </label>
                  <input
                    type="text"
                    value={deliveryTimeline}
                    onChange={(e) => setDeliveryTimeline(e.target.value)}
                    placeholder="e.g. 3 weeks"
                    className="mt-1.5 w-full rounded-xl border border-beige bg-cream px-3.5 py-2.5 text-sm text-ink placeholder:text-sage/70 focus:border-olive focus:outline-none"
                  />
                  {errors.deliveryTimeline && (
                    <p className="mt-1 text-xs text-rose-600">
                      {errors.deliveryTimeline}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ListingStatus)}
                    className="mt-1.5 w-full rounded-xl border border-beige bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-olive focus:outline-none"
                  >
                    <option value="Active">Active</option>
                    <option value="Paused">Paused</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-ink">
                    Bidding Window
                  </label>
                  <select
                    value={biddingWindow}
                    onChange={(e) =>
                      setBiddingWindow(e.target.value as '12h' | '24h' | '48h')
                    }
                    className="mt-1.5 w-full rounded-xl border border-beige bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-olive focus:outline-none"
                  >
                    <option value="12h">12 hours</option>
                    <option value="24h">24 hours</option>
                    <option value="48h">48 hours</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink">
                    Value Band
                  </label>
                  <select
                    value={valueBand}
                    onChange={(e) => setValueBand(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-beige bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-olive focus:outline-none"
                  >
                    <option value="Up to US$ 500">Up to US$ 500</option>
                    <option value="US$ 500 – US$ 2,500">
                      US$ 500 – US$ 2,500
                    </option>
                    <option value="US$ 2,500 – US$ 10,000">
                      US$ 2,500 – US$ 10,000
                    </option>
                    <option value="US$ 10,000+">US$ 10,000+</option>
                  </select>
                </div>

                <SecretPriceInput
                  id="seller-secret-min"
                  label="Secret Minimum Price"
                  value={secretMinimum}
                  onChange={setSecretMinimum}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-ink">
                  Description
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe deliverables, scope, and milestones..."
                  className="mt-1.5 w-full rounded-xl border border-beige bg-cream px-3.5 py-2.5 text-sm text-ink placeholder:text-sage/70 focus:border-olive focus:outline-none"
                />
                {errors.description && (
                  <p className="mt-1 text-xs text-rose-600">
                    {errors.description}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-ink">
                  Images (Optional)
                </label>
                <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                  <input
                    type="url"
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    placeholder="Paste an image URL..."
                    className="flex-1 rounded-xl border border-beige bg-cream px-3.5 py-2 text-sm text-ink placeholder:text-sage/70 focus:border-olive focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddImageUrl}
                    className="rounded-xl border border-beige bg-cream px-4 py-2 text-xs font-semibold text-ink hover:border-sage-light"
                  >
                    Add URL
                  </button>
                  <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-beige bg-cream px-4 py-2 text-xs font-semibold text-olive hover:border-sage-light">
                    <ImagePlus className="h-4 w-4" strokeWidth={1.5} />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {images.length > 0 && (
                  <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {images.map((src, idx) => (
                      <div
                        key={`${src}-${idx}`}
                        className="group relative overflow-hidden rounded-xl border border-beige bg-cream"
                      >
                        <img
                          src={src}
                          alt={`Listing ${idx + 1}`}
                          className="h-24 w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          className="absolute top-1.5 right-1.5 rounded-lg bg-olive/90 p-1 text-cream opacity-90 hover:bg-olive"
                          aria-label="Remove image"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-8 flex justify-end gap-3">
              <Link
                to="/dashboard"
                className="rounded-xl border border-beige bg-cream px-5 py-2.5 text-sm font-medium text-ink hover:border-sage-light"
              >
                Cancel
              </Link>
              <button
                type="submit"
                className="rounded-xl bg-olive px-6 py-2.5 text-sm font-semibold text-cream shadow-xs hover:bg-olive-secondary"
              >
                {isEditing ? 'Save Changes' : 'Publish Listing'}
              </button>
            </div>
          </form>
        )}
      </div>
    </DashboardLayout>
  );
}
