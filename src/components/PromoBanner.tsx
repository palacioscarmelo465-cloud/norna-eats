import {X} from 'lucide-react';
import {PromoOffer} from '../types/delivery';

interface PromoBannerProps {
  offer: PromoOffer;
  appliedPromoCode: string | null;
  onApplyCode: (offer: PromoOffer) => void;
  onDismiss: () => void;
}

export function PromoBanner({
  offer,
  appliedPromoCode,
  onApplyCode,
  onDismiss,
}: PromoBannerProps) {
  const isApplied = appliedPromoCode === offer.code;

  return (
    <div className="bg-red-600 text-white border-b border-red-700 h-10 flex items-center">
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-red-200 font-medium whitespace-nowrap hidden sm:inline">
            Ad ·
          </span>
          <p className="truncate font-medium">
            {offer.title} — Code{' '}
            <span className="font-mono font-semibold">{offer.code}</span>
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onApplyCode(offer)}
            className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isApplied
                ? 'bg-red-800 text-red-100'
                : 'bg-white text-red-600 hover:bg-red-50'
            }`}
          >
            {isApplied ? 'Applied' : 'Apply Code'}
          </button>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss advertisement banner"
            className="p-1 text-red-100 hover:text-white rounded transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
