import { Lock } from 'lucide-react';

/**
 * Clean interface for future cofhejs (InEuint64) integration.
 * Plaintext price stays only in component state and is never persisted
 * to localStorage, analytics, or backend/agent payloads.
 */
export interface SealedPriceHandle {
  isSealed: true;
  /** Placeholder handle; replace with InEuint64 ciphertext from cofhejs. */
  handle: string;
}

export function createDemoSealedHandle(): SealedPriceHandle {
  return {
    isSealed: true,
    handle: `demo-sealed-${Date.now()}`,
  };
}

interface SecretPriceInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string | null;
  helperText?: string;
}

export function SecretPriceInput({
  id,
  label,
  value,
  onChange,
  error,
  helperText,
}: SecretPriceInputProps) {
  const numeric = Number(value);
  const brlEstimate =
    !Number.isNaN(numeric) && numeric > 0
      ? (numeric * 5.75).toLocaleString('pt-BR', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
      : null;

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-xs font-medium text-ink">
        {label}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-xs font-semibold text-olive">
          US$
        </span>
        <input
          id={id}
          type="number"
          min="1"
          step="1"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="0.00"
          className={`w-full rounded-xl border bg-cream py-2.5 pr-10 pl-11 text-sm text-ink placeholder:text-sage/70 focus:outline-none ${
            error
              ? 'border-rose-500 focus:border-rose-600'
              : 'border-beige focus:border-olive'
          }`}
        />
        <Lock
          className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-gold"
          strokeWidth={1.5}
        />
      </div>
      <div className="flex items-center justify-between text-xs text-sage">
        <span>{brlEstimate ? `≈ R$ ${brlEstimate}` : 'Kept private in memory only'}</span>
        {helperText && <span>{helperText}</span>}
      </div>
      {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}
