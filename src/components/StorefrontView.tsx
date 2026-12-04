import {ArrowRight, MapPin, Minus, Navigation, Plus, Search, Star} from 'lucide-react';
import {useMemo, useState} from 'react';
import {
  CartItem,
  CuisineCategory,
  MenuItem,
  OrderRecord,
  PromoOffer,
  Restaurant,
} from '../types/delivery';
import {FoodImage} from './FoodImage';

interface StorefrontViewProps {
  restaurants: Restaurant[];
  sponsoredOffers: PromoOffer[];
  appliedPromoCode: string | null;
  onClaimPromo: (offer: PromoOffer) => void;
  onSelectRestaurant: (restaurant: Restaurant) => void;
  onQuickAddDish: (restaurant: Restaurant, dish: MenuItem) => void;
  cartItems: CartItem[];
  onUpdateCartQuantity: (cartItemId: string, delta: number) => void;
  activeOrder: OrderRecord | null;
  onOpenTracker: () => void;
  deliveryAddress: string;
  onChangeDeliveryAddress: (address: string) => void;
}

const CUISINES: CuisineCategory[] = [
  'All',
  'Burgers',
  'BBQ',
  'Pizza',
  'Tacos',
  'Chicken',
  'Bowls',
];

const CITY_PRESETS = [
  {label: 'Austin, TX', address: '401 Congress Ave, Apt 6B, Austin, TX 78701'},
  {label: 'New York, NY', address: '118 Mercer St, Floor 4, New York, NY 10012'},
  {label: 'Los Angeles, CA', address: '1620 Echo Park Ave, Los Angeles, CA 90026'},
  {label: 'Chicago, IL', address: '350 N Orleans St, Suite 410, Chicago, IL 60654'},
  {label: 'Boston, MA', address: '74 Chestnut St, Boston, MA 02108'},
];

type SortMode = 'recommended' | 'fastest' | 'lowest_fee' | 'top_rated';

export function StorefrontView({
  restaurants,
  sponsoredOffers,
  appliedPromoCode,
  onClaimPromo,
  onSelectRestaurant,
  onQuickAddDish,
  cartItems,
  onUpdateCartQuantity,
  activeOrder,
  onOpenTracker,
  deliveryAddress,
  onChangeDeliveryAddress,
}: StorefrontViewProps) {
  const [selectedCuisine, setSelectedCuisine] = useState<CuisineCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortMode>('recommended');
  const [isEditingAddress, setIsEditingAddress] = useState(false);

  const filteredRestaurants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = restaurants.filter((r) => {
      const matchesCuisine =
        selectedCuisine === 'All' || r.cuisine === selectedCuisine;
      if (!matchesCuisine) return false;
      if (!q) return true;
      const matchesRestaurant =
        r.name.toLowerCase().includes(q) ||
        r.cuisine.toLowerCase().includes(q) ||
        r.city.toLowerCase().includes(q) ||
        r.neighborhood.toLowerCase().includes(q);
      const matchesDish = r.menu.some(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.description.toLowerCase().includes(q)
      );
      return matchesRestaurant || matchesDish;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'fastest') return a.etaMinutes[0] - b.etaMinutes[0];
      if (sortBy === 'lowest_fee') return a.deliveryFee - b.deliveryFee;
      if (sortBy === 'top_rated') return b.rating - a.rating;
      return 0;
    });
  }, [restaurants, selectedCuisine, searchQuery, sortBy]);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Live Active Order Quick Bar */}
      {activeOrder && activeOrder.status !== 'delivered' && (
        <section
          aria-label="Active delivery"
          className="bg-white border border-zinc-200 rounded-xl p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="w-10 h-10 rounded-lg bg-red-50 text-red-600 flex items-center justify-center shrink-0">
              <Navigation className="w-5 h-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-zinc-900 truncate">
                {activeOrder.status === 'nearby'
                  ? `${activeOrder.courier.name} is nearby with your ${activeOrder.restaurant.name} order`
                  : `Delivering from ${activeOrder.restaurant.name}`}
              </p>
              <p className="text-xs text-zinc-500 tabular-nums mt-0.5 truncate">
                Order #{activeOrder.id} · Courier: {activeOrder.courier.name} ·{' '}
                {Math.round(activeOrder.progress * 100)}% complete
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenTracker}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <span>Track Live Map</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </section>
      )}

      {/* Editorial Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-white border border-zinc-200 rounded-2xl overflow-hidden">
        <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <p className="text-xs font-medium text-red-600 tracking-wide uppercase">
              Norna Eats & Delivery
            </p>
            <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-zinc-900 leading-[1.15] text-balance">
              American neighborhood kitchens, delivered hot to your door.
            </h1>
            <p className="text-base text-zinc-600 leading-relaxed max-w-xl">
              Order curated burgers, Texas brisket, New York sourdough pies, and
              coastal bowls with live courier map tracking and 100% direct
              driver tipping.
            </p>
          </div>

          <div className="space-y-3">
            {/* Delivery Address Bar */}
            <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <MapPin
                    className="w-4 h-4 text-red-600 shrink-0"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <span className="block text-[11px] font-medium text-zinc-500">
                      Delivering to
                    </span>
                    {isEditingAddress ? (
                      <input
                        type="text"
                        value={deliveryAddress}
                        onChange={(e) => onChangeDeliveryAddress(e.target.value)}
                        onBlur={() => setIsEditingAddress(false)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') setIsEditingAddress(false);
                        }}
                        autoFocus
                        className="w-full text-sm font-medium text-zinc-900 bg-white border border-zinc-300 rounded px-2 py-0.5 mt-0.5 focus:outline-none focus:ring-2 focus:ring-red-600"
                      />
                    ) : (
                      <span className="block text-sm font-medium text-zinc-900 truncate">
                        {deliveryAddress}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditingAddress((v) => !v)}
                  className="text-xs font-semibold text-red-600 hover:text-red-700 whitespace-nowrap shrink-0 px-2 py-1 rounded hover:bg-red-50 transition-colors"
                >
                  {isEditingAddress ? 'Done' : 'Change'}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 mt-2.5 pt-2.5 border-t border-zinc-200/70">
                <span className="text-[11px] text-zinc-500 mr-1">US Hubs:</span>
                {CITY_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      onChangeDeliveryAddress(preset.address);
                      setIsEditingAddress(false);
                    }}
                    className={`text-xs px-2 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      deliveryAddress === preset.address
                        ? 'bg-red-600 text-white font-medium'
                        : 'bg-white border border-zinc-200 text-zinc-700 hover:border-zinc-300'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search
                className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search restaurants, burgers, brisket, tacos, or cities..."
                aria-label="Search restaurants or dishes"
                className="w-full pl-10 pr-4 py-3 bg-white border border-zinc-200 rounded-xl text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 relative min-h-[260px] lg:min-h-full">
          <FoodImage
            src={`${import.meta.env.BASE_URL}src/assets/images/hero_american_feast_1796400290265.jpg`}
            alt="Double smash burger and crispy fries from Ironclad Burger Co."
            className="w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"
          />
          <div className="absolute bottom-0 left-0 right-0 p-6 text-white flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-red-300">
                Featured Kitchen · Austin, TX
              </p>
              <p className="text-lg font-display font-semibold">
                Ironclad Burger Co.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectRestaurant(restaurants[0])}
              className="px-4 py-2 rounded-lg bg-white text-zinc-900 hover:bg-zinc-100 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Order Now
            </button>
          </div>
        </div>
      </section>

      {/* Sponsored Partner Advertisements */}
      {sponsoredOffers.length > 0 && (
        <section aria-label="Sponsored promotions" className="space-y-4">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-lg font-display font-bold text-zinc-900">
              Sponsored Partner Deals
            </h2>
            <span className="text-xs text-zinc-500">
              Featured kitchen promotions
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {sponsoredOffers.map((offer) => {
              const isClaimed = appliedPromoCode === offer.code;
              return (
                <article
                  key={offer.code}
                  className="bg-white border border-zinc-200 rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch"
                >
                  {offer.imageUrl && (
                    <div className="sm:col-span-5 aspect-[4/3] sm:aspect-auto bg-zinc-100">
                      <FoodImage
                        src={offer.imageUrl}
                        alt={offer.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div
                    className={`${
                      offer.imageUrl ? 'sm:col-span-7' : 'sm:col-span-12'
                    } p-5 flex flex-col justify-between gap-4`}
                  >
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-medium text-zinc-500">
                        {offer.sponsorLabel}
                      </p>
                      <h3 className="text-base font-display font-bold text-zinc-900 leading-snug">
                        {offer.title}
                      </h3>
                      <p className="text-xs text-zinc-600 leading-relaxed">
                        {offer.subtitle}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-3 border-t border-zinc-100">
                      <span className="text-xs font-mono font-semibold text-red-600">
                        Code: {offer.code}
                      </span>
                      <button
                        type="button"
                        onClick={() => onClaimPromo(offer)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          isClaimed
                            ? 'bg-zinc-900 text-white hover:bg-zinc-800'
                            : 'bg-red-600 text-white hover:bg-red-700'
                        }`}
                      >
                        {isClaimed ? 'View Kitchen' : 'Claim Offer'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Filter & Sort Controls */}
      <section aria-label="Restaurant filters" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Segmented Filter Tabs */}
          <div
            role="tablist"
            aria-label="Cuisine category"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0"
          >
            {CUISINES.map((cuisine) => {
              const isSelected = selectedCuisine === cuisine;
              return (
                <button
                  key={cuisine}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedCuisine(cuisine)}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600 ${
                    isSelected
                      ? 'bg-red-600 text-white'
                      : 'bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-100'
                  }`}
                >
                  {cuisine}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <label
              htmlFor="sort-restaurants"
              className="text-xs font-medium text-zinc-500 whitespace-nowrap"
            >
              Sort by
            </label>
            <select
              id="sort-restaurants"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortMode)}
              className="bg-white border border-zinc-200 rounded-lg px-3 py-2 text-sm text-zinc-800 focus:outline-none focus:ring-2 focus:ring-red-600"
            >
              <option value="recommended">Recommended</option>
              <option value="fastest">Fastest Delivery</option>
              <option value="lowest_fee">Lowest Delivery Fee</option>
              <option value="top_rated">Highest Rated</option>
            </select>
          </div>
        </div>

        {/* 3-Column Restaurant Grid */}
        {filteredRestaurants.length === 0 ? (
          <div className="bg-white border border-zinc-200 rounded-2xl p-12 text-center space-y-3">
            <p className="text-base font-display font-semibold text-zinc-900">
              No restaurants match "{searchQuery}"
            </p>
            <p className="text-sm text-zinc-500">
              Try clearing your search or switching back to all American kitchens.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCuisine('All');
              }}
              className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRestaurants.map((restaurant) => {
              const signatureDish = restaurant.menu[0];
              const existingCartEntry = cartItems.find(
                (entry) =>
                  entry.restaurantId === restaurant.id &&
                  entry.item.id === signatureDish.id
              );
              return (
                <article
                  key={restaurant.id}
                  className="group bg-white border border-zinc-200 rounded-xl overflow-hidden transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => onSelectRestaurant(restaurant)}
                    className="text-left flex flex-col flex-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                  >
                    <div className="aspect-[4/3] w-full bg-zinc-100 overflow-hidden">
                      <FoodImage
                        src={restaurant.imageUrl}
                        alt={`${restaurant.name} — ${restaurant.cuisine}`}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="p-5 pb-3 flex-1 flex flex-col justify-between gap-2">
                      <div>
                        <div className="flex items-baseline justify-between gap-3">
                          <h2 className="text-base font-display font-semibold text-zinc-900 group-hover:text-red-600 transition-colors truncate">
                            {restaurant.name}
                          </h2>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-900 tabular-nums shrink-0">
                            <Star
                              className="w-3.5 h-3.5 fill-red-600 text-red-600"
                              aria-hidden="true"
                            />
                            {restaurant.rating.toFixed(1)}
                          </span>
                        </div>

                        <p className="text-xs text-zinc-500 mt-1 truncate">
                          {restaurant.cuisine} · {restaurant.neighborhood},{' '}
                          {restaurant.city}
                        </p>
                      </div>

                      <div className="pt-2 flex items-center justify-between text-xs text-zinc-600 tabular-nums">
                        <span>
                          {restaurant.etaMinutes[0]}–{restaurant.etaMinutes[1]}{' '}
                          min
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          ${restaurant.deliveryFee.toFixed(2)} delivery
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-red-600">
                          Full Menu
                        </span>
                      </div>
                    </div>
                  </button>

                  {/* Direct Catalog Quick Add Row */}
                  <div className="px-5 py-3 bg-zinc-50/70 border-t border-zinc-100 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-zinc-800 truncate">
                        {signatureDish.name}
                      </p>
                      <p className="text-[11px] text-zinc-500 tabular-nums">
                        ${signatureDish.price.toFixed(2)}
                      </p>
                    </div>

                    {existingCartEntry ? (
                      <div className="inline-flex items-center gap-1 bg-white border border-red-200 rounded-lg p-0.5 shrink-0">
                        <button
                          type="button"
                          aria-label={`Remove one ${signatureDish.name}`}
                          onClick={() =>
                            onUpdateCartQuantity(existingCartEntry.cartItemId, -1)
                          }
                          className="w-7 h-7 rounded-md flex items-center justify-center text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-5 text-center text-xs font-semibold text-zinc-900 tabular-nums">
                          {existingCartEntry.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Add one more ${signatureDish.name}`}
                          onClick={() =>
                            onUpdateCartQuantity(existingCartEntry.cartItemId, 1)
                          }
                          className="w-7 h-7 rounded-md flex items-center justify-center text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onQuickAddDish(restaurant, signatureDish)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 active:bg-red-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Add to Cart</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
