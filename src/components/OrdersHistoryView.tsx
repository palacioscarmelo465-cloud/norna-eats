import {Navigation, RotateCcw} from 'lucide-react';
import {OrderRecord} from '../types/delivery';
import {FoodImage} from './FoodImage';

interface OrdersHistoryViewProps {
  orders: OrderRecord[];
  onTrackOrder: (orderId: string) => void;
  onReorder: (order: OrderRecord) => void;
  onBrowseRestaurants: () => void;
}

export function OrdersHistoryView({
  orders,
  onTrackOrder,
  onReorder,
  onBrowseRestaurants,
}: OrdersHistoryViewProps) {
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-zinc-900">
            Your Orders
          </h1>
          <p className="text-sm text-zinc-500 mt-0.5">
            Track active deliveries or reorder your favorites
          </p>
        </div>
        <button
          type="button"
          onClick={onBrowseRestaurants}
          className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          New Order
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-2xl p-12 text-center space-y-3">
          <p className="text-base font-display font-semibold text-zinc-900">
            No orders yet
          </p>
          <p className="text-sm text-zinc-500">
            Your placed orders and courier receipts will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const isActive = order.status !== 'delivered';
            return (
              <article
                key={order.id}
                className="bg-white border border-zinc-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className="w-20 h-16 rounded-xl overflow-hidden bg-zinc-100 shrink-0">
                    <FoodImage
                      src={order.restaurant.imageUrl}
                      alt={order.restaurant.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-display font-bold text-zinc-900 truncate">
                        {order.restaurant.name}
                      </h2>
                      <span
                        className={`text-xs font-semibold ${
                          isActive ? 'text-red-600' : 'text-zinc-500'
                        }`}
                      >
                        · {isActive ? 'In Progress' : 'Delivered'}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500 truncate">
                      Order #{order.id} · {order.placedAt} · Courier:{' '}
                      {order.courier.name}
                    </p>
                    <p className="text-xs text-zinc-600 truncate">
                      {order.items
                        .map((i) => `${i.quantity}x ${i.item.name}`)
                        .join(', ')}
                    </p>
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0">
                  <div className="text-left sm:text-right">
                    <p className="text-sm font-bold text-zinc-900 tabular-nums">
                      ${order.total.toFixed(2)}
                    </p>
                    <p className="text-[11px] text-zinc-500 tabular-nums">
                      Tip: ${order.tipAmount.toFixed(2)}
                    </p>
                  </div>

                  {isActive ? (
                    <button
                      type="button"
                      onClick={() => onTrackOrder(order.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors"
                    >
                      <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Track Live</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onReorder(order)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-800 text-xs font-semibold transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Reorder</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
