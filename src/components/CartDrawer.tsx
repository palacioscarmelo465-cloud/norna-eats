import {Heart, MapPin, Minus, Plus, ShoppingBag, Tag, Trash2, X} from 'lucide-react';
import {FormEvent, useMemo, useState} from 'react';
import {CartItem, PromoOffer, Restaurant} from '../types/delivery';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  restaurant: Restaurant | null;
  deliveryAddress: string;
  onChangeDeliveryAddress: (addr: string) => void;
  onUpdateQuantity: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onClearCart: () => void;
  promoOffers: PromoOffer[];
  appliedPromoCode: string | null;
  onApplyPromoCode: (code: string | null) => void;
  onPlaceOrder: (payload: {
    tipAmount: number;
    dropoffAddress: string;
    dropoffNote: string;
    dropoffOption: 'Leave at door' | 'Meet at door' | 'Meet at lobby';
    discountAmount: number;
    effectiveDeliveryFee: number;
  }) => void;
}

const TIP_PERCENTAGES = [10, 15, 20, 25];

export function CartDrawer({
  isOpen,
  onClose,
  items,
  restaurant,
  deliveryAddress,
  onChangeDeliveryAddress,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  promoOffers,
  appliedPromoCode,
  onApplyPromoCode,
  onPlaceOrder,
}: CartDrawerProps) {
  const [tipMode, setTipMode] = useState<'percent' | 'custom'>('percent');
  const [tipPercent, setTipPercent] = useState<number>(15);
  const [customTip, setCustomTip] = useState<string>('5.00');
  const [promoInput, setPromoInput] = useState<string>('');
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);
  const [dropoffOption, setDropoffOption] = useState<
    'Leave at door' | 'Meet at door' | 'Meet at lobby'
  >('Leave at door');
  const [dropoffNote, setDropoffNote] = useState<string>(
    'Call or message on arrival, front porch bench.'
  );

  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, entry) =>
          sum + (entry.item.price + entry.extraPrice) * entry.quantity,
        0
      ),
    [items]
  );

  const baseDeliveryFee = restaurant ? restaurant.deliveryFee : 0;
  const serviceFee = subtotal > 0 ? Math.max(1.49, Number((subtotal * 0.08).toFixed(2))) : 0;

  const activePromo = useMemo(
    () =>
      appliedPromoCode
        ? promoOffers.find(
            (p) => p.code.toUpperCase() === appliedPromoCode.toUpperCase()
          ) ?? null
        : null,
    [appliedPromoCode, promoOffers]
  );

  const promoEvaluation = useMemo(() => {
    if (!activePromo || !restaurant) {
      return {
        isEligible: false,
        reason: null as string | null,
        discountAmount: 0,
        effectiveDeliveryFee: baseDeliveryFee,
      };
    }

    if (
      activePromo.restaurantId &&
      activePromo.restaurantId !== restaurant.id
    ) {
      return {
        isEligible: false,
        reason: `Code ${activePromo.code} is valid only for its featured partner kitchen.`,
        discountAmount: 0,
        effectiveDeliveryFee: baseDeliveryFee,
      };
    }

    if (subtotal < activePromo.minSubtotal) {
      const remaining = activePromo.minSubtotal - subtotal;
      return {
        isEligible: false,
        reason: `Add $${remaining.toFixed(2)} more to unlock ${activePromo.code}.`,
        discountAmount: 0,
        effectiveDeliveryFee: baseDeliveryFee,
      };
    }

    if (activePromo.discountType === 'free_delivery') {
      return {
        isEligible: true,
        reason: `${activePromo.code} applied · Free delivery`,
        discountAmount: 0,
        effectiveDeliveryFee: 0,
      };
    }

    if (activePromo.discountType === 'flat_off') {
      const discount = Math.min(subtotal, activePromo.amount);
      return {
        isEligible: true,
        reason: `${activePromo.code} applied · -$${discount.toFixed(2)}`,
        discountAmount: Number(discount.toFixed(2)),
        effectiveDeliveryFee: baseDeliveryFee,
      };
    }

    const discount = Math.min(
      subtotal,
      Number(((subtotal * activePromo.amount) / 100).toFixed(2))
    );
    return {
      isEligible: true,
      reason: `${activePromo.code} applied · ${activePromo.amount}% off`,
      discountAmount: discount,
      effectiveDeliveryFee: baseDeliveryFee,
    };
  }, [activePromo, restaurant, subtotal, baseDeliveryFee]);

  const tipAmount = useMemo(() => {
    if (subtotal <= 0) return 0;
    if (tipMode === 'custom') {
      const parsed = parseFloat(customTip);
      return Number.isFinite(parsed) && parsed >= 0
        ? Number(parsed.toFixed(2))
        : 0;
    }
    return Number(((subtotal * tipPercent) / 100).toFixed(2));
  }, [subtotal, tipMode, tipPercent, customTip]);

  const total = Math.max(
    0,
    subtotal -
      promoEvaluation.discountAmount +
      promoEvaluation.effectiveDeliveryFee +
      serviceFee +
      tipAmount
  );

  const handlePromoSubmit = (e: FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    const match = promoOffers.find((p) => p.code.toUpperCase() === code);
    if (!match) {
      setPromoFeedback(`Promo code "${code}" not recognized.`);
      return;
    }
    setPromoFeedback(null);
    onApplyPromoCode(match.code);
    setPromoInput('');
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Your delivery cart"
    >
      <div className="bg-white w-full max-w-md h-full flex flex-col border-l border-zinc-200 shadow-2xl">
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-display font-bold text-zinc-900">
              Your Order
            </h2>
            {restaurant && (
              <p className="text-xs text-zinc-500 truncate">
                From {restaurant.name} · {restaurant.city}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                className="text-xs font-medium text-zinc-500 hover:text-red-600 px-2 py-1 rounded"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close cart"
              className="w-9 h-9 rounded-lg border border-zinc-200 flex items-center justify-center text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Cart Content */}
        {items.length === 0 || !restaurant ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-xl bg-zinc-100 text-zinc-400 flex items-center justify-center">
              <ShoppingBag className="w-6 h-6" aria-hidden="true" />
            </div>
            <h3 className="text-base font-display font-semibold text-zinc-900">
              Your cart is empty
            </h3>
            <p className="text-sm text-zinc-500 max-w-xs">
              Browse American restaurants to add burgers, smokehouse BBQ, pizzas,
              or fresh bowls.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition-colors"
            >
              Browse Restaurants
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Itemized List */}
              <div className="space-y-3">
                {items.map((entry) => {
                  const unit = entry.item.price + entry.extraPrice;
                  const choiceSummary = Object.values(entry.selectedChoices).join(
                    ' · '
                  );
                  return (
                    <div
                      key={entry.cartItemId}
                      className="pb-3 border-b border-zinc-100 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <p className="text-sm font-semibold text-zinc-900">
                          {entry.item.name}
                        </p>
                        {choiceSummary && (
                          <p className="text-xs text-zinc-500">
                            {choiceSummary}
                          </p>
                        )}
                        {entry.specialNote && (
                          <p className="text-xs text-zinc-400 italic">
                            Note: {entry.specialNote}
                          </p>
                        )}
                        <div className="flex items-center gap-2 pt-1">
                          <div className="inline-flex items-center border border-zinc-200 rounded-md">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() =>
                                onUpdateQuantity(entry.cartItemId, -1)
                              }
                              className="w-7 h-7 flex items-center justify-center text-zinc-600 hover:bg-zinc-50"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-6 text-center text-xs font-semibold tabular-nums">
                              {entry.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() =>
                                onUpdateQuantity(entry.cartItemId, 1)
                              }
                              className="w-7 h-7 flex items-center justify-center text-zinc-600 hover:bg-zinc-50"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <button
                            type="button"
                            aria-label="Remove item"
                            onClick={() => onRemoveItem(entry.cartItemId)}
                            className="p-1.5 text-zinc-400 hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <span className="text-sm font-semibold text-zinc-900 tabular-nums shrink-0">
                        ${(unit * entry.quantity).toFixed(2)}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Delivery Location & Instructions */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold text-zinc-900 uppercase tracking-wide">
                  Delivery Details
                </h3>
                <div className="space-y-2">
                  <label
                    htmlFor="cart-address"
                    className="block text-xs font-medium text-zinc-600"
                  >
                    Street address
                  </label>
                  <div className="relative">
                    <MapPin
                      className="w-4 h-4 text-red-600 absolute left-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      id="cart-address"
                      type="text"
                      value={deliveryAddress}
                      onChange={(e) => onChangeDeliveryAddress(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-red-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    ['Leave at door', 'Meet at door', 'Meet at lobby'] as const
                  ).map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setDropoffOption(option)}
                      className={`py-2 px-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                        dropoffOption === option
                          ? 'border-red-600 bg-red-50 text-red-700'
                          : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  value={dropoffNote}
                  onChange={(e) => setDropoffNote(e.target.value)}
                  placeholder="Gate code, building instructions..."
                  aria-label="Delivery instructions"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-red-600"
                />
              </div>

              {/* Courier Tip Section */}
              <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Heart
                      className="w-4 h-4 text-red-600"
                      aria-hidden="true"
                    />
                    <span className="text-sm font-semibold text-zinc-900">
                      Tip your deliverer
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-red-600 tabular-nums">
                    ${tipAmount.toFixed(2)}
                  </span>
                </div>
                <p className="text-xs text-zinc-500">
                  100% of your tip goes directly to your Norna courier. You can
                  also add more during live delivery.
                </p>

                <div className="grid grid-cols-5 gap-1.5">
                  {TIP_PERCENTAGES.map((pct) => {
                    const active = tipMode === 'percent' && tipPercent === pct;
                    return (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => {
                          setTipMode('percent');
                          setTipPercent(pct);
                        }}
                        className={`py-2 rounded-lg text-xs font-semibold border transition-colors tabular-nums ${
                          active
                            ? 'bg-red-600 border-red-600 text-white'
                            : 'bg-white border-zinc-200 text-zinc-800 hover:border-zinc-300'
                        }`}
                      >
                        {pct}%
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setTipMode('custom')}
                    className={`py-2 rounded-lg text-xs font-semibold border transition-colors ${
                      tipMode === 'custom'
                        ? 'bg-red-600 border-red-600 text-white'
                        : 'bg-white border-zinc-200 text-zinc-800 hover:border-zinc-300'
                    }`}
                  >
                    Other
                  </button>
                </div>

                {tipMode === 'custom' && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-zinc-600">
                      Custom tip ($)
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      value={customTip}
                      onChange={(e) => setCustomTip(e.target.value)}
                      className="w-28 px-3 py-1.5 rounded-lg border border-zinc-200 bg-white text-sm font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-red-600"
                    />
                  </div>
                )}
              </div>

              {/* Partner Promo Code Box */}
              <div className="border border-zinc-200 rounded-xl p-4 space-y-2.5 bg-white">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-900">
                    <Tag className="w-3.5 h-3.5 text-red-600" aria-hidden="true" />
                    <span>Promo Code</span>
                  </div>
                  {activePromo && (
                    <button
                      type="button"
                      onClick={() => onApplyPromoCode(null)}
                      className="text-[11px] font-medium text-zinc-500 hover:text-red-600"
                    >
                      Remove {activePromo.code}
                    </button>
                  )}
                </div>

                <form onSubmit={handlePromoSubmit} className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="NORNAFREE, BRISKET5, PIZZA15..."
                    aria-label="Promo code"
                    className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-zinc-200 uppercase font-mono focus:outline-none focus:ring-2 focus:ring-red-600"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors"
                  >
                    Apply
                  </button>
                </form>

                {promoFeedback && (
                  <p className="text-[11px] text-red-600">{promoFeedback}</p>
                )}
                {promoEvaluation.reason && (
                  <p
                    className={`text-[11px] font-medium ${
                      promoEvaluation.isEligible
                        ? 'text-emerald-700'
                        : 'text-amber-700'
                    }`}
                  >
                    {promoEvaluation.reason}
                  </p>
                )}
              </div>
            </div>

            {/* Totals & Checkout Footer */}
            <div className="p-6 border-t border-zinc-200 bg-white space-y-4">
              <div className="space-y-1.5 text-xs text-zinc-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="tabular-nums font-medium text-zinc-900">
                    ${subtotal.toFixed(2)}
                  </span>
                </div>
                {promoEvaluation.discountAmount > 0 && (
                  <div className="flex justify-between text-red-600 font-medium">
                    <span>Promo ({activePromo?.code})</span>
                    <span className="tabular-nums">
                      -${promoEvaluation.discountAmount.toFixed(2)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Delivery fee</span>
                  <span className="tabular-nums font-medium text-zinc-900">
                    {promoEvaluation.effectiveDeliveryFee === 0 &&
                    baseDeliveryFee > 0 ? (
                      <>
                        <span className="line-through text-zinc-400 mr-1.5">
                          ${baseDeliveryFee.toFixed(2)}
                        </span>
                        <span className="text-red-600">$0.00</span>
                      </>
                    ) : (
                      `$${promoEvaluation.effectiveDeliveryFee.toFixed(2)}`
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Service fee</span>
                  <span className="tabular-nums font-medium text-zinc-900">
                    ${serviceFee.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Deliverer tip</span>
                  <span className="tabular-nums font-semibold text-red-600">
                    ${tipAmount.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-zinc-200 text-sm font-bold text-zinc-900">
                  <span>Total</span>
                  <span className="tabular-nums">${total.toFixed(2)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onPlaceOrder({
                    tipAmount,
                    dropoffAddress: deliveryAddress,
                    dropoffNote,
                    dropoffOption,
                    discountAmount: promoEvaluation.discountAmount,
                    effectiveDeliveryFee: promoEvaluation.effectiveDeliveryFee,
                  });
                }}
                className="w-full py-3.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 active:bg-red-800 text-white text-sm font-semibold transition-colors tabular-nums"
              >
                Place Order · ${total.toFixed(2)}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
