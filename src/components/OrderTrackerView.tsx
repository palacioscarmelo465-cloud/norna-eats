import {
  CheckCircle2,
  Heart,
  MapPin,
  MessageSquare,
  Navigation,
  Phone,
  Send,
  Star,
  Store,
  X,
} from 'lucide-react';
import {FormEvent, useState} from 'react';
import {
  haversineDistanceMiles,
  interpolatePathPosition,
} from '../data/restaurants';
import {OrderRecord, OrderStatus, PromoOffer} from '../types/delivery';
import {FoodImage} from './FoodImage';
import {LiveTrackingMap} from './LiveTrackingMap';

interface OrderTrackerViewProps {
  activeOrder: OrderRecord | null;
  quotaExceeded: boolean;
  onUpdateRoutePath: (orderId: string, path: {lat: number; lng: number}[]) => void;
  onAddExtraTip: (orderId: string, extraAmount: number) => void;
  onSendMessage: (orderId: string, text: string) => void;
  onRateOrder: (orderId: string, rating: number) => void;
  onSimulationControl: (
    orderId: string,
    action: 'speed_1x' | 'speed_3x' | 'jump_near' | 'mark_delivered'
  ) => void;
  simulationSpeed: 1 | 3;
  onLaunchSampleOrder: () => void;
  onBackToRestaurants: () => void;
  partnerOffer: PromoOffer;
  appliedPromoCode: string | null;
  onClaimPromo: (offer: PromoOffer) => void;
}

const TIMELINE_STEPS: {key: OrderStatus; label: string}[] = [
  {key: 'confirmed', label: 'Order Confirmed'},
  {key: 'preparing', label: 'Kitchen Preparing'},
  {key: 'picked_up', label: 'Courier Picked Up'},
  {key: 'en_route', label: 'On the Way'},
  {key: 'nearby', label: 'Deliverer Near You'},
  {key: 'delivered', label: 'Delivered'},
];

export function OrderTrackerView({
  activeOrder,
  quotaExceeded,
  onUpdateRoutePath,
  onAddExtraTip,
  onSendMessage,
  onRateOrder,
  onSimulationControl,
  simulationSpeed,
  onLaunchSampleOrder,
  onBackToRestaurants,
  partnerOffer,
  appliedPromoCode,
  onClaimPromo,
}: OrderTrackerViewProps) {
  const [messageInput, setMessageInput] = useState('');
  const [showPhoneCard, setShowPhoneCard] = useState(false);
  const [customExtraTip, setCustomExtraTip] = useState('');
  const [hidePartnerAd, setHidePartnerAd] = useState(false);

  if (!activeOrder) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white border border-zinc-200 rounded-2xl p-8 sm:p-12 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
            <Navigation className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-display font-bold text-zinc-900">
            No active delivery right now
          </h1>
          <p className="text-sm text-zinc-600 max-w-md mx-auto">
            Order from any American kitchen to watch your deliverer move live on
            Google Maps, get nearby alerts, and send tips—or preview a sample
            live route right now.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onBackToRestaurants}
              className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors"
            >
              Browse Restaurants
            </button>
            <button
              type="button"
              onClick={onLaunchSampleOrder}
              className="px-5 py-2.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-800 text-sm font-semibold transition-colors"
            >
              Launch Sample Live Delivery
            </button>
          </div>
        </div>
      </main>
    );
  }

  const courierPosition = interpolatePathPosition(
    activeOrder.routePath,
    activeOrder.progress
  );
  const dropoffCoords = activeOrder.restaurant.defaultDropoff.coordinates;
  const distanceMiles = haversineDistanceMiles(courierPosition, dropoffCoords);
  const isNearby =
    activeOrder.status === 'nearby' ||
    (activeOrder.status !== 'delivered' && distanceMiles <= 0.28);
  const etaMinutes =
    activeOrder.status === 'delivered'
      ? 0
      : Math.max(1, (1 - activeOrder.progress) * 14);

  const currentStepIndex = TIMELINE_STEPS.findIndex(
    (s) => s.key === activeOrder.status
  );

  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = messageInput.trim();
    if (!trimmed) return;
    onSendMessage(activeOrder.id, trimmed);
    setMessageInput('');
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Nearby Alert Banner */}
      {isNearby && activeOrder.status !== 'delivered' && (
        <div
          role="status"
          className="bg-red-600 text-white rounded-xl px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-sm"
        >
          <div className="flex items-center gap-3">
            <Navigation className="w-5 h-5 shrink-0" aria-hidden="true" />
            <p className="text-sm font-medium">
              <span className="font-bold">Deliverer is near you:</span>{' '}
              {activeOrder.courier.name} is{' '}
              <span className="font-mono font-semibold tabular-nums">
                {distanceMiles < 0.2
                  ? `${Math.max(40, Math.round(distanceMiles * 5280))} ft`
                  : `${distanceMiles.toFixed(2)} mi`}
              </span>{' '}
              away ({activeOrder.dropoffOption}).
            </p>
          </div>
          <span className="text-xs font-medium text-red-100 tabular-nums shrink-0">
            Order #{activeOrder.id}
          </span>
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Live Map + Simulation Controls */}
        <div className="lg:col-span-7 space-y-4">
          <LiveTrackingMap
            orderId={activeOrder.id}
            restaurantName={activeOrder.restaurant.name}
            restaurantCoords={activeOrder.restaurant.coordinates}
            dropoffAddress={activeOrder.dropoffAddress}
            dropoffCoords={dropoffCoords}
            courier={activeOrder.courier}
            courierPosition={courierPosition}
            routePath={activeOrder.routePath}
            onRoutePathResolved={(path) =>
              onUpdateRoutePath(activeOrder.id, path)
            }
            status={activeOrder.status}
            distanceMiles={distanceMiles}
            etaMinutes={etaMinutes}
            isNearby={isNearby}
            quotaExceeded={quotaExceeded}
          />

          {/* Interactive Tracking Pace Bar */}
          <div className="bg-white border border-zinc-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-zinc-900">
                Live Courier Simulation
              </p>
              <p className="text-[11px] text-zinc-500">
                Test proximity detection or fast-forward route progress
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onSimulationControl(activeOrder.id, 'speed_1x')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  simulationSpeed === 1
                    ? 'bg-zinc-900 text-white border-zinc-900'
                    : 'bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-50'
                }`}
              >
                1x Pace
              </button>
              <button
                type="button"
                onClick={() => onSimulationControl(activeOrder.id, 'speed_3x')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  simulationSpeed === 3
                    ? 'bg-zinc-900 text-white border-zinc-900'
                    : 'bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-50'
                }`}
              >
                3x Fast
              </button>
              {activeOrder.status !== 'delivered' && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      onSimulationControl(activeOrder.id, 'jump_near')
                    }
                    className="px-3 py-1.5 rounded-lg text-xs font-medium border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 transition-colors"
                  >
                    Simulate Near Me
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onSimulationControl(activeOrder.id, 'mark_delivered')
                    }
                    className="px-3 py-1.5 rounded-lg text-xs font-medium bg-red-600 text-white hover:bg-red-700 transition-colors"
                  >
                    Complete Delivery
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right: Status, Courier Card, Extra Tipping, Chat, Receipt */}
        <div className="lg:col-span-5 space-y-5">
          {/* Status Timeline Card */}
          <section className="bg-white border border-zinc-200 rounded-2xl p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-red-600 tabular-nums">
                  Order #{activeOrder.id}
                </p>
                <h1 className="text-xl font-display font-bold text-zinc-900 mt-0.5">
                  {activeOrder.status === 'delivered'
                    ? 'Order Delivered'
                    : isNearby
                      ? 'Courier Arriving Nearby'
                      : 'Heading Your Way'}
                </h1>
                <p className="text-xs text-zinc-500 mt-1">
                  {activeOrder.restaurant.name} → {activeOrder.dropoffAddress}
                </p>
              </div>
              {activeOrder.status !== 'delivered' && (
                <div className="text-right shrink-0">
                  <span className="block text-lg font-mono font-bold text-zinc-900 tabular-nums">
                    {Math.max(1, Math.round(etaMinutes))} min
                  </span>
                  <span className="block text-[11px] text-zinc-500">
                    Est. arrival
                  </span>
                </div>
              )}
            </div>

            {/* Clean Step Progress */}
            <div className="space-y-2.5 pt-2 border-t border-zinc-100">
              {TIMELINE_STEPS.map((step, idx) => {
                const isDone = idx <= currentStepIndex;
                const isCurrent = idx === currentStepIndex;
                return (
                  <div
                    key={step.key}
                    className="flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          isDone ? 'text-red-600' : 'text-zinc-300'
                        }`}
                        aria-hidden="true"
                      />
                      <span
                        className={
                          isCurrent
                            ? 'font-semibold text-zinc-900'
                            : isDone
                              ? 'text-zinc-700'
                              : 'text-zinc-400'
                        }
                      >
                        {step.label}
                      </span>
                    </div>
                    {isCurrent && activeOrder.status !== 'delivered' && (
                      <span className="text-[11px] font-medium text-red-600">
                        Current
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Deliverer Profile & Direct Messaging */}
          <section className="bg-white border border-zinc-200 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-full bg-zinc-900 text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
                  {activeOrder.courier.avatarInitials}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-display font-bold text-zinc-900 truncate">
                      {activeOrder.courier.name}
                    </h2>
                    <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-zinc-800 tabular-nums">
                      <Star
                        className="w-3 h-3 fill-red-600 text-red-600"
                        aria-hidden="true"
                      />
                      {activeOrder.courier.rating}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 truncate mt-0.5">
                    {activeOrder.courier.vehicle} ·{' '}
                    {activeOrder.courier.licensePlate} ·{' '}
                    {activeOrder.courier.totalDeliveries.toLocaleString()} trips
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowPhoneCard((v) => !v)}
                aria-label="Toggle courier phone contact"
                className="w-9 h-9 rounded-lg border border-zinc-200 flex items-center justify-center text-zinc-700 hover:bg-zinc-50 shrink-0"
              >
                <Phone className="w-4 h-4" />
              </button>
            </div>

            {showPhoneCard && (
              <div className="bg-zinc-50 border border-zinc-200 rounded-lg px-3.5 py-2.5 text-xs text-zinc-700 flex items-center justify-between">
                <span>Masked Courier Line:</span>
                <span className="font-mono font-semibold text-zinc-900">
                  {activeOrder.courier.phone}
                </span>
              </div>
            )}

            {/* Quick Messages */}
            <div className="space-y-2.5 pt-2 border-t border-zinc-100">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-700">
                <MessageSquare className="w-3.5 h-3.5 text-red-600" aria-hidden="true" />
                <span>Messages with {activeOrder.courier.name}</span>
              </div>

              <div className="max-h-36 overflow-y-auto space-y-2 bg-zinc-50 rounded-xl p-3 border border-zinc-100">
                {activeOrder.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.sender === 'customer' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-lg px-3 py-1.5 text-xs ${
                        msg.sender === 'customer'
                          ? 'bg-red-600 text-white'
                          : 'bg-white border border-zinc-200 text-zinc-800'
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className="text-[10px] text-zinc-400 mt-0.5 tabular-nums">
                      {msg.timestamp}
                    </span>
                  </div>
                ))}
              </div>

              <form onSubmit={handleChatSubmit} className="flex gap-2">
                <input
                  type="text"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder="Message your deliverer..."
                  aria-label="Message your deliverer"
                  className="flex-1 px-3 py-2 text-xs rounded-lg border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-red-600"
                />
                <button
                  type="submit"
                  aria-label="Send message"
                  className="px-3.5 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium inline-flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </section>

          {/* Add Extra Tip for Deliverer */}
          <section className="bg-white border border-zinc-200 rounded-2xl p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-red-600" aria-hidden="true" />
                <h2 className="text-sm font-display font-bold text-zinc-900">
                  Tip {activeOrder.courier.name}
                </h2>
              </div>
              <span className="text-sm font-semibold text-red-600 tabular-nums">
                Current tip: ${activeOrder.tipAmount.toFixed(2)}
              </span>
            </div>
            <p className="text-xs text-zinc-500">
              Want to thank your deliverer with a little extra? Add directly to
              their payout anytime.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {[2, 4, 6].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => onAddExtraTip(activeOrder.id, amt)}
                  className="px-3.5 py-2 rounded-lg border border-zinc-200 bg-white hover:border-red-600 hover:text-red-600 text-xs font-semibold transition-colors tabular-nums"
                >
                  +${amt.toFixed(2)}
                </button>
              ))}
              <div className="flex items-center gap-1.5 ml-auto">
                <input
                  type="number"
                  min="1"
                  step="1"
                  placeholder="$"
                  value={customExtraTip}
                  onChange={(e) => setCustomExtraTip(e.target.value)}
                  aria-label="Custom extra tip amount"
                  className="w-16 px-2.5 py-2 rounded-lg border border-zinc-200 text-xs font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-red-600"
                />
                <button
                  type="button"
                  onClick={() => {
                    const parsed = parseFloat(customExtraTip);
                    if (Number.isFinite(parsed) && parsed > 0) {
                      onAddExtraTip(activeOrder.id, parsed);
                      setCustomExtraTip('');
                    }
                  }}
                  className="px-3 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors"
                >
                  Add
                </button>
              </div>
            </div>

            {activeOrder.status === 'delivered' && (
              <div className="pt-3 mt-2 border-t border-zinc-100 flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-zinc-700">
                  {activeOrder.customerRating
                    ? `You rated this delivery ${activeOrder.customerRating}/5`
                    : 'Rate your delivery:'}
                </span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => onRateOrder(activeOrder.id, star)}
                      aria-label={`Rate ${star} stars`}
                      className="p-1"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          (activeOrder.customerRating ?? 0) >= star
                            ? 'fill-red-600 text-red-600'
                            : 'text-zinc-300 hover:text-red-400'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Compact Receipt Summary */}
          <section className="bg-white border border-zinc-200 rounded-2xl p-6 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900">
              <Store className="w-4 h-4 text-zinc-500" aria-hidden="true" />
              <span>{activeOrder.restaurant.name} Receipt</span>
            </div>
            <div className="space-y-1.5 text-xs text-zinc-600">
              {activeOrder.items.map((item) => (
                <div
                  key={item.cartItemId}
                  className="flex justify-between gap-2"
                >
                  <span className="truncate">
                    {item.quantity}x {item.item.name}
                  </span>
                  <span className="tabular-nums shrink-0">
                    $
                    {(
                      (item.item.price + item.extraPrice) *
                      item.quantity
                    ).toFixed(2)}
                  </span>
                </div>
              ))}
              <div className="pt-2 border-t border-zinc-100 flex justify-between">
                <span>Delivery + Service</span>
                <span className="tabular-nums">
                  ${(activeOrder.deliveryFee + activeOrder.serviceFee).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Courier Tip</span>
                <span className="tabular-nums text-red-600 font-medium">
                  ${activeOrder.tipAmount.toFixed(2)}
                </span>
              </div>
              <div className="pt-2 border-t border-zinc-200 flex justify-between text-sm font-bold text-zinc-900">
                <span>Total Paid</span>
                <span className="tabular-nums">
                  ${activeOrder.total.toFixed(2)}
                </span>
              </div>
            </div>
            <div className="pt-2 flex items-center gap-2 text-[11px] text-zinc-500">
              <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {activeOrder.dropoffOption} · {activeOrder.dropoffNote}
              </span>
            </div>
          </section>

          {/* Subtle Sponsored Partner Offer */}
          {!hidePartnerAd && (
            <section
              aria-label="Sponsored partner offer"
              className="bg-white border border-zinc-200 rounded-2xl overflow-hidden flex items-stretch"
            >
              {partnerOffer.imageUrl && (
                <div className="w-24 bg-zinc-100 shrink-0">
                  <FoodImage
                    src={partnerOffer.imageUrl}
                    alt={partnerOffer.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="p-4 flex-1 min-w-0 flex flex-col justify-between gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] text-zinc-500">
                      {partnerOffer.sponsorLabel}
                    </p>
                    <p className="text-xs font-semibold text-zinc-900 mt-0.5">
                      {partnerOffer.title}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setHidePartnerAd(true)}
                    aria-label="Dismiss partner advertisement"
                    className="p-1 text-zinc-400 hover:text-zinc-700 shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono font-semibold text-red-600">
                    Code: {partnerOffer.code}
                  </span>
                  <button
                    type="button"
                    onClick={() => onClaimPromo(partnerOffer)}
                    className="text-xs font-semibold text-red-600 hover:text-red-700 whitespace-nowrap"
                  >
                    {appliedPromoCode === partnerOffer.code
                      ? 'Code Saved'
                      : 'Claim for Next Order'}
                  </button>
                </div>
              </div>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
