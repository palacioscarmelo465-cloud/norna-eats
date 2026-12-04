import {Minus, Plus, ShoppingBag, Star, X} from 'lucide-react';
import {useMemo, useState} from 'react';
import {CartItem, MenuItem, Restaurant} from '../types/delivery';
import {FoodImage} from './FoodImage';

interface RestaurantMenuModalProps {
  restaurant: Restaurant;
  onClose: () => void;
  onAddToCart: (cartItem: CartItem, replaceExisting?: boolean) => void;
  cartItems: CartItem[];
  onUpdateCartQuantity: (cartItemId: string, delta: number) => void;
  onOpenCart: () => void;
  existingCartRestaurantId: string | null;
  existingCartRestaurantName: string | null;
}

export function RestaurantMenuModal({
  restaurant,
  onClose,
  onAddToCart,
  cartItems,
  onUpdateCartQuantity,
  onOpenCart,
  existingCartRestaurantId,
  existingCartRestaurantName,
}: RestaurantMenuModalProps) {
  const [selectedDish, setSelectedDish] = useState<MenuItem>(restaurant.menu[0]);
  const [quantity, setQuantity] = useState(1);
  const [selectedChoices, setSelectedChoices] = useState<Record<string, string>>(
    () => buildDefaultChoices(restaurant.menu[0])
  );
  const [specialNote, setSpecialNote] = useState('');
  const [pendingCartConflict, setPendingCartConflict] = useState<CartItem | null>(
    null
  );

  function buildDefaultChoices(dish: MenuItem): Record<string, string> {
    const initial: Record<string, string> = {};
    dish.options?.forEach((group) => {
      if (group.choices.length > 0) {
        initial[group.label] = group.choices[0].name;
      }
    });
    return initial;
  }

  const handleSelectDish = (dish: MenuItem) => {
    setSelectedDish(dish);
    setQuantity(1);
    setSelectedChoices(buildDefaultChoices(dish));
    setSpecialNote('');
  };

  const extraPrice = useMemo(() => {
    if (!selectedDish.options) return 0;
    return selectedDish.options.reduce((sum, group) => {
      const chosenName = selectedChoices[group.label];
      const match = group.choices.find((c) => c.name === chosenName);
      return sum + (match?.priceDelta ?? 0);
    }, 0);
  }, [selectedDish, selectedChoices]);

  const unitPrice = selectedDish.price + extraPrice;
  const lineTotal = unitPrice * quantity;

  const restaurantCartItems = useMemo(
    () => cartItems.filter((c) => c.restaurantId === restaurant.id),
    [cartItems, restaurant.id]
  );

  const restaurantCartCount = useMemo(
    () => restaurantCartItems.reduce((sum, c) => sum + c.quantity, 0),
    [restaurantCartItems]
  );

  const restaurantCartSubtotal = useMemo(
    () =>
      restaurantCartItems.reduce(
        (sum, c) => sum + (c.item.price + c.extraPrice) * c.quantity,
        0
      ),
    [restaurantCartItems]
  );

  const groupedCategories = useMemo(() => {
    const groups: Record<string, MenuItem[]> = {};
    restaurant.menu.forEach((item) => {
      if (!groups[item.category]) groups[item.category] = [];
      groups[item.category].push(item);
    });
    return Object.entries(groups);
  }, [restaurant.menu]);

  const submitCartItem = (newCartItem: CartItem, closeAfter: boolean) => {
    if (
      existingCartRestaurantId &&
      existingCartRestaurantId !== restaurant.id
    ) {
      setPendingCartConflict(newCartItem);
      return;
    }

    onAddToCart(newCartItem, false);
    if (closeAfter) {
      onClose();
    }
  };

  const handleAddClick = () => {
    const newCartItem: CartItem = {
      cartItemId: `${restaurant.id}-${selectedDish.id}-${Date.now()}`,
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      item: selectedDish,
      quantity,
      selectedChoices,
      extraPrice,
      specialNote: specialNote.trim(),
    };

    submitCartItem(newCartItem, true);
  };

  const handleQuickAddDish = (dish: MenuItem) => {
    const defaults = buildDefaultChoices(dish);
    const newCartItem: CartItem = {
      cartItemId: `${restaurant.id}-${dish.id}-${Date.now()}`,
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      item: dish,
      quantity: 1,
      selectedChoices: defaults,
      extraPrice: 0,
      specialNote: '',
    };

    submitCartItem(newCartItem, false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="restaurant-modal-title"
    >
      <div className="bg-white border border-zinc-200 rounded-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-zinc-200">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <h2
                id="restaurant-modal-title"
                className="text-xl font-display font-bold text-zinc-900 truncate"
              >
                {restaurant.name}
              </h2>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-800 tabular-nums shrink-0">
                <Star
                  className="w-3.5 h-3.5 fill-red-600 text-red-600"
                  aria-hidden="true"
                />
                {restaurant.rating.toFixed(1)} ({restaurant.reviewCount})
              </span>
            </div>
            <p className="text-xs text-zinc-500 mt-0.5 truncate">
              {restaurant.cuisine} · {restaurant.address} ·{' '}
              {restaurant.etaMinutes[0]}–{restaurant.etaMinutes[1]} min · $
              {restaurant.deliveryFee.toFixed(2)} delivery
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="w-10 h-10 rounded-lg border border-zinc-200 flex items-center justify-center text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Conflict Warning */}
        {pendingCartConflict && (
          <div className="bg-red-50 border-b border-red-200 px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-red-900">
              Your cart currently contains items from{' '}
              <span className="font-semibold">{existingCartRestaurantName}</span>.
              Start a new cart from{' '}
              <span className="font-semibold">{restaurant.name}</span> instead?
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setPendingCartConflict(null)}
                className="px-3 py-1.5 rounded-lg border border-red-200 bg-white text-xs font-medium text-zinc-700 hover:bg-zinc-50"
              >
                Keep Current
              </button>
              <button
                type="button"
                onClick={() => {
                  onAddToCart(pendingCartConflict, true);
                  setPendingCartConflict(null);
                }}
                className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
              >
                Replace Cart
              </button>
            </div>
          </div>
        )}

        {/* Split Menu Browser + Item Customizer */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Full Menu List */}
          <div className="lg:col-span-7 p-6 space-y-6 border-b lg:border-b-0 lg:border-r border-zinc-200">
            <div className="aspect-[16/7] w-full rounded-xl overflow-hidden bg-zinc-100">
              <FoodImage
                src={restaurant.imageUrl}
                alt={restaurant.name}
                className="w-full h-full object-cover"
              />
            </div>

            {groupedCategories.map(([category, items]) => (
              <div key={category} className="space-y-3">
                <h3 className="text-sm font-display font-semibold text-zinc-900 border-b border-zinc-100 pb-2">
                  {category}
                </h3>
                <div className="space-y-2">
                  {items.map((dish) => {
                    const isSelected = selectedDish.id === dish.id;
                    const inCartItem = restaurantCartItems.find(
                      (c) => c.item.id === dish.id
                    );
                    return (
                      <div
                        key={dish.id}
                        className={`rounded-xl border transition-colors flex items-center justify-between gap-3 p-3.5 ${
                          isSelected
                            ? 'border-red-600 bg-red-50/40'
                            : 'border-zinc-200 bg-white hover:border-zinc-300'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleSelectDish(dish)}
                          className="flex-1 text-left min-w-0 focus:outline-none"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-zinc-900">
                              {dish.name}
                            </span>
                            {dish.popular && (
                              <span className="text-[11px] font-medium text-red-600">
                                · Popular
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed mt-0.5">
                            {dish.description}
                          </p>
                          <div className="flex items-center gap-2 mt-1.5 text-xs tabular-nums">
                            <span className="font-semibold text-zinc-900">
                              ${dish.price.toFixed(2)}
                            </span>
                            {dish.calories && (
                              <>
                                <span className="text-zinc-300" aria-hidden="true">
                                  ·
                                </span>
                                <span className="text-zinc-400">
                                  {dish.calories} kcal
                                </span>
                              </>
                            )}
                          </div>
                        </button>

                        {inCartItem ? (
                          <div className="inline-flex items-center gap-1 bg-white border border-red-200 rounded-lg p-0.5 shrink-0">
                            <button
                              type="button"
                              aria-label={`Remove one ${dish.name}`}
                              onClick={() =>
                                onUpdateCartQuantity(inCartItem.cartItemId, -1)
                              }
                              className="w-7 h-7 rounded-md flex items-center justify-center text-red-600 hover:bg-red-50"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-5 text-center text-xs font-semibold text-zinc-900 tabular-nums">
                              {inCartItem.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`Add one more ${dish.name}`}
                              onClick={() =>
                                onUpdateCartQuantity(inCartItem.cartItemId, 1)
                              }
                              className="w-7 h-7 rounded-md flex items-center justify-center text-red-600 hover:bg-red-50"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleQuickAddDish(dish)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Add</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Right: Contiguous Purchase / Customization Module */}
          <div className="lg:col-span-5 p-6 bg-zinc-50/60 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div>
                <p className="text-xs font-medium text-red-600">
                  {selectedDish.category}
                </p>
                <h3 className="text-lg font-display font-bold text-zinc-900 mt-1">
                  {selectedDish.name}
                </h3>
                <p className="text-sm text-zinc-600 mt-1.5 leading-relaxed">
                  {selectedDish.description}
                </p>
              </div>

              {selectedDish.options?.map((group) => (
                <div key={group.label} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-zinc-800">
                      {group.label}
                    </span>
                    {group.required && (
                      <span className="text-[11px] text-zinc-500">
                        Required
                      </span>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    {group.choices.map((choice) => {
                      const active =
                        selectedChoices[group.label] === choice.name;
                      return (
                        <button
                          key={choice.name}
                          type="button"
                          onClick={() =>
                            setSelectedChoices((prev) => ({
                              ...prev,
                              [group.label]: choice.name,
                            }))
                          }
                          className={`w-full px-3 py-2.5 rounded-lg border text-left text-xs font-medium flex items-center justify-between transition-colors ${
                            active
                              ? 'border-red-600 bg-white text-red-700'
                              : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300'
                          }`}
                        >
                          <span>{choice.name}</span>
                          {choice.priceDelta > 0 && (
                            <span className="tabular-nums text-zinc-500">
                              +${choice.priceDelta.toFixed(2)}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              <div className="space-y-1.5">
                <label
                  htmlFor="kitchen-note"
                  className="block text-xs font-semibold text-zinc-800"
                >
                  Kitchen instructions (optional)
                </label>
                <textarea
                  id="kitchen-note"
                  rows={2}
                  value={specialNote}
                  onChange={(e) => setSpecialNote(e.target.value)}
                  placeholder="E.g., sauces on the side, extra crispy..."
                  className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-red-600"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-600">
                  Quantity
                </span>
                <div className="inline-flex items-center gap-2 bg-white border border-zinc-200 rounded-lg p-1">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-8 h-8 rounded-md flex items-center justify-center text-zinc-700 hover:bg-zinc-100"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-6 text-center text-sm font-semibold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="w-8 h-8 rounded-md flex items-center justify-center text-zinc-700 hover:bg-zinc-100"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddClick}
                className="w-full py-3 px-4 rounded-xl bg-red-600 hover:bg-red-700 active:bg-red-800 text-white text-sm font-semibold transition-colors tabular-nums"
              >
                Add to Cart · ${lineTotal.toFixed(2)}
              </button>
            </div>
          </div>
        </div>

        {/* Sticky Modal Cart Summary Bar */}
        {restaurantCartCount > 0 && (
          <div className="px-6 py-3.5 bg-white border-t border-zinc-200 flex items-center justify-between gap-4">
            <div className="text-xs text-zinc-600 tabular-nums">
              <span className="font-semibold text-zinc-900">
                {restaurantCartCount}{' '}
                {restaurantCartCount === 1 ? 'item' : 'items'}
              </span>{' '}
              in cart · ${restaurantCartSubtotal.toFixed(2)}
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCart();
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors"
            >
              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
              <span>View Cart & Checkout</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
