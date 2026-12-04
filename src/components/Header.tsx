import {ShoppingBag} from 'lucide-react';
import {AppView} from '../types/delivery';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  cartCount: number;
  cartSubtotal: number;
  onOpenCart: () => void;
  hasActiveOrder: boolean;
}

export function Header({
  activeView,
  onNavigate,
  cartCount,
  cartSubtotal,
  onOpenCart,
  hasActiveOrder,
}: HeaderProps) {
  const navItems: {id: AppView; label: string}[] = [
    {id: 'storefront', label: 'Restaurants'},
    {id: 'tracker', label: hasActiveOrder ? 'Track Order' : 'Live Map'},
    {id: 'orders', label: 'Orders'},
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-zinc-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('storefront')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600 rounded-md py-1"
        >
          <span
            aria-hidden="true"
            className="w-7 h-7 rounded-lg bg-red-600 flex items-center justify-center text-white font-display font-bold text-sm tracking-tight"
          >
            N
          </span>
          <span className="font-display font-bold text-lg tracking-tight text-zinc-900">
            Norna Eats
          </span>
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-5 whitespace-nowrap shrink-0 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600 rounded-sm ${
                  isActive
                    ? 'text-red-600 font-semibold'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-red-600"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 active:bg-red-800 text-white text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">
              {cartCount > 0
                ? `Cart (${cartCount}) · $${cartSubtotal.toFixed(2)}`
                : 'Cart (0)'}
            </span>
          </button>
        </div>
      </div>

      {/* Compact mobile navigation strip */}
      <nav
        aria-label="Mobile"
        className="flex md:hidden items-center justify-around border-t border-zinc-100 px-2 bg-white"
      >
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`py-2.5 px-2 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                isActive
                  ? 'border-red-600 text-red-600 font-semibold'
                  : 'border-transparent text-zinc-600'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
