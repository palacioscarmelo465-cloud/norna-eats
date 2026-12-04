import {useCallback, useEffect, useMemo, useState} from 'react';
import {CartDrawer} from './components/CartDrawer';
import {Header} from './components/Header';
import {OrdersHistoryView} from './components/OrdersHistoryView';
import {OrderTrackerView} from './components/OrderTrackerView';
import {PromoBanner} from './components/PromoBanner';
import {RestaurantMenuModal} from './components/RestaurantMenuModal';
import {StorefrontView} from './components/StorefrontView';
import {
  haversineDistanceMiles,
  interpolatePathPosition,
  PROMO_OFFERS,
  RESTAURANTS,
  SAMPLE_COURIERS,
} from './data/restaurants';
import {
  AppView,
  CartItem,
  LatLngLiteral,
  MenuItem,
  OrderRecord,
  OrderStatus,
  PromoOffer,
  Restaurant,
} from './types/delivery';

const SEED_PAST_ORDER: OrderRecord = {
  id: 'NE-3910',
  restaurant: RESTAURANTS[1],
  items: [
    {
      cartItemId: 'seed-1',
      restaurantId: RESTAURANTS[1].id,
      restaurantName: RESTAURANTS[1].name,
      item: RESTAURANTS[1].menu[0],
      quantity: 1,
      selectedChoices: {'Brisket Cut': 'Moist (Fatty)'},
      extraPrice: 0,
      specialNote: '',
    },
    {
      cartItemId: 'seed-2',
      restaurantId: RESTAURANTS[1].id,
      restaurantName: RESTAURANTS[1].name,
      item: RESTAURANTS[1].menu[2],
      quantity: 1,
      selectedChoices: {},
      extraPrice: 0,
      specialNote: '',
    },
  ],
  subtotal: 31.9,
  deliveryFee: 2.49,
  serviceFee: 2.55,
  tipAmount: 6.0,
  total: 42.94,
  dropoffAddress: '401 Congress Ave, Apt 6B, Austin, TX 78701',
  dropoffNote: 'Leave on porch bench.',
  dropoffOption: 'Leave at door',
  status: 'delivered',
  courier: SAMPLE_COURIERS[0],
  progress: 1,
  routePath: RESTAURANTS[1].routeWaypoints,
  placedAt: 'Yesterday · 7:15 PM',
  messages: [
    {
      id: 'm-seed-1',
      sender: 'courier',
      text: 'Picked up your brisket platter from Redwood Smokehouse. On my way!',
      timestamp: '7:26 PM',
    },
    {
      id: 'm-seed-2',
      sender: 'courier',
      text: 'Dropped off on the porch bench as requested. Enjoy!',
      timestamp: '7:39 PM',
    },
  ],
  customerRating: 5,
};

function formatNowTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function App() {
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [activeView, setActiveView] = useState<AppView>('storefront');
  const [deliveryAddress, setDeliveryAddress] = useState<string>(
    '401 Congress Ave, Apt 6B, Austin, TX 78701'
  );
  const [selectedRestaurant, setSelectedRestaurant] =
    useState<Restaurant | null>(null);

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [orders, setOrders] = useState<OrderRecord[]>([SEED_PAST_ORDER]);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [simulationSpeed, setSimulationSpeed] = useState<1 | 3>(1);

  const [isPromoBannerVisible, setIsPromoBannerVisible] = useState(true);
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(null);

  const [pendingQuickAddConflict, setPendingQuickAddConflict] = useState<{
    item: CartItem;
    existingRestaurantName: string;
  } | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2800);
    return () => clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    const handleQuotaExceeded = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    };
  }, []);

  const cartRestaurant = useMemo(() => {
    if (cartItems.length === 0) return null;
    return (
      RESTAURANTS.find((r) => r.id === cartItems[0].restaurantId) ?? null
    );
  }, [cartItems]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, entry) => sum + entry.quantity, 0),
    [cartItems]
  );

  const cartSubtotal = useMemo(
    () =>
      cartItems.reduce(
        (sum, entry) =>
          sum + (entry.item.price + entry.extraPrice) * entry.quantity,
        0
      ),
    [cartItems]
  );

  const activeOrder = useMemo(() => {
    if (activeOrderId) {
      return orders.find((o) => o.id === activeOrderId) ?? null;
    }
    return orders.find((o) => o.status !== 'delivered') ?? null;
  }, [orders, activeOrderId]);

  const handleAddToCart = useCallback(
    (newItem: CartItem, replaceExisting = false) => {
      setCartItems((prev) => {
        if (replaceExisting) return [newItem];
        const newChoicesKey = JSON.stringify(newItem.selectedChoices);
        const matchIdx = prev.findIndex(
          (entry) =>
            entry.restaurantId === newItem.restaurantId &&
            entry.item.id === newItem.item.id &&
            JSON.stringify(entry.selectedChoices) === newChoicesKey &&
            entry.specialNote === newItem.specialNote
        );
        if (matchIdx >= 0) {
          return prev.map((entry, idx) =>
            idx === matchIdx
              ? {...entry, quantity: entry.quantity + newItem.quantity}
              : entry
          );
        }
        return [...prev, newItem];
      });
      showToast(`Added ${newItem.quantity}x ${newItem.item.name} to cart`);
    },
    [showToast]
  );

  const handleQuickAddDish = useCallback(
    (restaurant: Restaurant, dish: MenuItem) => {
      const defaults: Record<string, string> = {};
      dish.options?.forEach((group) => {
        if (group.choices.length > 0) {
          defaults[group.label] = group.choices[0].name;
        }
      });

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

      if (cartRestaurant && cartRestaurant.id !== restaurant.id) {
        setPendingQuickAddConflict({
          item: newCartItem,
          existingRestaurantName: cartRestaurant.name,
        });
        return;
      }

      handleAddToCart(newCartItem, false);
    },
    [cartRestaurant, handleAddToCart]
  );

  const handleUpdateQuantity = useCallback(
    (cartItemId: string, delta: number) => {
      setCartItems((prev) =>
        prev
          .map((item) =>
            item.cartItemId === cartItemId
              ? {...item, quantity: item.quantity + delta}
              : item
          )
          .filter((item) => item.quantity > 0)
      );
    },
    []
  );

  const handleRemoveItem = useCallback((cartItemId: string) => {
    setCartItems((prev) =>
      prev.filter((item) => item.cartItemId !== cartItemId)
    );
  }, []);

  const createAndActivateOrder = useCallback(
    (params: {
      restaurant: Restaurant;
      items: CartItem[];
      tipAmount: number;
      dropoffAddress: string;
      dropoffNote: string;
      dropoffOption: 'Leave at door' | 'Meet at door' | 'Meet at lobby';
      discountAmount?: number;
      effectiveDeliveryFee?: number;
      initialStatus?: OrderStatus;
      initialProgress?: number;
    }) => {
      const subtotal = params.items.reduce(
        (sum, e) => sum + (e.item.price + e.extraPrice) * e.quantity,
        0
      );
      const deliveryFee =
        params.effectiveDeliveryFee ?? params.restaurant.deliveryFee;
      const serviceFee = Math.max(1.49, Number((subtotal * 0.08).toFixed(2)));
      const discount = params.discountAmount ?? 0;
      const total = Math.max(
        0,
        subtotal - discount + deliveryFee + serviceFee + params.tipAmount
      );
      const courier =
        SAMPLE_COURIERS[Math.floor(Math.random() * SAMPLE_COURIERS.length)];
      const orderId = `NE-${Math.floor(4000 + Math.random() * 5900)}`;

      const newOrder: OrderRecord = {
        id: orderId,
        restaurant: params.restaurant,
        items: params.items,
        subtotal,
        deliveryFee,
        serviceFee,
        tipAmount: params.tipAmount,
        total,
        dropoffAddress:
          params.dropoffAddress || params.restaurant.defaultDropoff.address,
        dropoffNote: params.dropoffNote,
        dropoffOption: params.dropoffOption,
        status: params.initialStatus ?? 'confirmed',
        courier,
        progress: params.initialProgress ?? 0,
        routePath: params.restaurant.routeWaypoints,
        placedAt: `Today · ${formatNowTime()}`,
        messages: [
          {
            id: `msg-${Date.now()}`,
            sender: 'courier',
            text: `Hi! I'm ${courier.name}, assigned to deliver your ${params.restaurant.name} order.`,
            timestamp: formatNowTime(),
          },
        ],
      };

      setOrders((prev) => [newOrder, ...prev]);
      setActiveOrderId(orderId);
      setActiveView('tracker');
      return newOrder;
    },
    []
  );

  const handlePlaceOrder = useCallback(
    (payload: {
      tipAmount: number;
      dropoffAddress: string;
      dropoffNote: string;
      dropoffOption: 'Leave at door' | 'Meet at door' | 'Meet at lobby';
      discountAmount: number;
      effectiveDeliveryFee: number;
    }) => {
      if (!cartRestaurant || cartItems.length === 0) return;
      createAndActivateOrder({
        restaurant: cartRestaurant,
        items: cartItems,
        tipAmount: payload.tipAmount,
        dropoffAddress: payload.dropoffAddress,
        dropoffNote: payload.dropoffNote,
        dropoffOption: payload.dropoffOption,
        discountAmount: payload.discountAmount,
        effectiveDeliveryFee: payload.effectiveDeliveryFee,
      });
      setCartItems([]);
      setAppliedPromoCode(null);
      setIsCartOpen(false);
      showToast('Order placed! Tracking your deliverer live.');
    },
    [cartRestaurant, cartItems, createAndActivateOrder, showToast]
  );

  const handleClaimPromo = useCallback(
    (offer: PromoOffer) => {
      setAppliedPromoCode(offer.code);
      if (offer.restaurantId) {
        const target = RESTAURANTS.find((r) => r.id === offer.restaurantId);
        if (target) {
          setSelectedRestaurant(target);
          setActiveView('storefront');
        }
      }
      showToast(`Promo code ${offer.code} applied to your checkout`);
    },
    [showToast]
  );

  const handleLaunchSampleOrder = useCallback(() => {
    const sampleRest = RESTAURANTS[0];
    createAndActivateOrder({
      restaurant: sampleRest,
      items: [
        {
          cartItemId: `sample-${Date.now()}`,
          restaurantId: sampleRest.id,
          restaurantName: sampleRest.name,
          item: sampleRest.menu[0],
          quantity: 1,
          selectedChoices: {
            Preparation: 'Classic Double',
            'Side Pairing': 'Sea Salt Shoestring Fries (+$3.95)',
          },
          extraPrice: 3.95,
          specialNote: 'Extra pickles on the side',
        },
      ],
      tipAmount: 4.5,
      dropoffAddress: sampleRest.defaultDropoff.address,
      dropoffNote: 'Front lobby call box #602',
      dropoffOption: 'Leave at door',
      initialStatus: 'en_route',
      initialProgress: 0.25,
    });
  }, [createAndActivateOrder]);

  // Live simulation loop for active delivery movement & automatic proximity alert
  useEffect(() => {
    const interval = setInterval(() => {
      setOrders((prevOrders) =>
        prevOrders.map((order) => {
          if (order.status === 'delivered') return order;

          if (order.status === 'confirmed') {
            return {...order, status: 'preparing'};
          }
          if (order.status === 'preparing') {
            return {
              ...order,
              status: 'picked_up',
              progress: 0.04,
              messages: [
                ...order.messages,
                {
                  id: `msg-pu-${Date.now()}`,
                  sender: 'courier',
                  text: `Picked up your order from ${order.restaurant.name}. Heading your way!`,
                  timestamp: formatNowTime(),
                },
              ],
            };
          }

          const step = simulationSpeed === 3 ? 0.08 : 0.025;
          const nextProgress = Math.min(1, order.progress + step);
          const nextPos = interpolatePathPosition(
            order.routePath,
            nextProgress
          );
          const dist = haversineDistanceMiles(
            nextPos,
            order.restaurant.defaultDropoff.coordinates
          );

          let nextStatus: OrderStatus = 'en_route';
          const extraMessages = [...order.messages];

          if (nextProgress >= 1) {
            nextStatus = 'delivered';
            extraMessages.push({
              id: `msg-del-${Date.now()}`,
              sender: 'courier',
              text: `Delivered (${order.dropoffOption}). Thank you for ordering with Norna Eats!`,
              timestamp: formatNowTime(),
            });
          } else if (dist <= 0.28 || nextProgress >= 0.78) {
            nextStatus = 'nearby';
            if (order.status !== 'nearby') {
              extraMessages.push({
                id: `msg-near-${Date.now()}`,
                sender: 'courier',
                text: "I'm just around the corner—less than 2 minutes away!",
                timestamp: formatNowTime(),
              });
            }
          }

          return {
            ...order,
            progress: nextProgress,
            status: nextStatus,
            messages: extraMessages,
          };
        })
      );
    }, 1500);

    return () => clearInterval(interval);
  }, [simulationSpeed]);

  const handleUpdateRoutePath = useCallback(
    (orderId: string, path: LatLngLiteral[]) => {
      if (path.length < 2) return;
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? {...o, routePath: path} : o))
      );
    },
    []
  );

  const handleAddExtraTip = useCallback(
    (orderId: string, extraAmount: number) => {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                tipAmount: Number((o.tipAmount + extraAmount).toFixed(2)),
                total: Number((o.total + extraAmount).toFixed(2)),
                messages: [
                  ...o.messages,
                  {
                    id: `msg-tip-${Date.now()}`,
                    sender: 'courier',
                    text: `Thank you so much for the extra $${extraAmount.toFixed(2)} tip! Really appreciate it.`,
                    timestamp: formatNowTime(),
                  },
                ],
              }
            : o
        )
      );
      showToast(`Added $${extraAmount.toFixed(2)} tip for your deliverer`);
    },
    [showToast]
  );

  const handleSendMessage = useCallback((orderId: string, text: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              messages: [
                ...o.messages,
                {
                  id: `msg-c-${Date.now()}`,
                  sender: 'customer',
                  text,
                  timestamp: formatNowTime(),
                },
                {
                  id: `msg-r-${Date.now() + 1}`,
                  sender: 'courier',
                  text: 'Got it, thanks for the update! See you soon.',
                  timestamp: formatNowTime(),
                },
              ],
            }
          : o
      )
    );
  }, []);

  const handleRateOrder = useCallback(
    (orderId: string, rating: number) => {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? {...o, customerRating: rating} : o
        )
      );
      showToast(`Rated delivery ${rating}/5 stars`);
    },
    [showToast]
  );

  const handleSimulationControl = useCallback(
    (
      orderId: string,
      action: 'speed_1x' | 'speed_3x' | 'jump_near' | 'mark_delivered'
    ) => {
      if (action === 'speed_1x') {
        setSimulationSpeed(1);
        return;
      }
      if (action === 'speed_3x') {
        setSimulationSpeed(3);
        return;
      }

      setOrders((prev) =>
        prev.map((o) => {
          if (o.id !== orderId) return o;
          if (action === 'jump_near') {
            return {
              ...o,
              status: 'nearby',
              progress: 0.84,
              messages: [
                ...o.messages,
                {
                  id: `msg-jnear-${Date.now()}`,
                  sender: 'courier',
                  text: 'Just pulled onto your block—arriving in about 1 minute!',
                  timestamp: formatNowTime(),
                },
              ],
            };
          }
          return {
            ...o,
            status: 'delivered',
            progress: 1,
          };
        })
      );
    },
    []
  );

  const handleReorder = useCallback(
    (order: OrderRecord) => {
      setCartItems(order.items);
      setDeliveryAddress(order.dropoffAddress);
      setIsCartOpen(true);
    },
    []
  );

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 text-zinc-900">
mport {useCallback, useEffect, useMemo, useState} from 'react';
import {CartDrawer} from './components/CartDrawer';
import {Header} from './components/Header';
import {OrdersHistoryView} from './components/OrdersHistoryView';
import {OrderTrackerView} from './components/OrderTrackerView';
import {PromoBanner} from './components/PromoBanner';
import {RestaurantMenuModal} from './components/RestaurantMenuModal';
import {StorefrontView} from './components/StorefrontView';
import {
  haversineDistanceMiles,
  interpolatePathPosition,
  PROMO_OFFERS,
  RESTAURANTS,
  SAMPLE_COURIERS,
} from './data/restaurants';
import {
  AppView,
  CartItem,
  LatLngLiteral,
  MenuItem,
  OrderRecord,
  OrderStatus,
  PromoOffer,
  Restaurant,
} from './types/delivery';

const SEED_PAST_ORDER: OrderRecord = {
  id: 'NE-3910',
  restaurant: RESTAURANTS[1],
  items: [
    {
      cartItemId: 'seed-1',
      restaurantId: RESTAURANTS[1].id,
      restaurantName: RESTAURANTS[1].name,
      item: RESTAURANTS[1].menu[0],
      quantity: 1,
      selectedChoices: {'Brisket Cut': 'Moist (Fatty)'},
      extraPrice: 0,
      specialNote: '',
    },
    {
      cartItemId: 'seed-2',
      restaurantId: RESTAURANTS[1].id,
      restaurantName: RESTAURANTS[1].name,
      item: RESTAURANTS[1].menu[2],
      quantity: 1,
      selectedChoices: {},
      extraPrice: 0,
      specialNote: '',
    },
  ],
  subtotal: 31.9,
  deliveryFee: 2.49,
  serviceFee: 2.55,
  tipAmount: 6.0,
  total: 42.94,
  dropoffAddress: '401 Congress Ave, Apt 6B, Austin, TX 78701',
  dropoffNote: 'Leave on porch bench.',
  dropoffOption: 'Leave at door',
  status: 'delivered',
  courier: SAMPLE_COURIERS[0],
  progress: 1,
  routePath: RESTAURANTS[1].routeWaypoints,
  placedAt: 'Yesterday · 7:15 PM',
  messages: [
    {
      id: 'm-seed-1',
      sender: 'courier',
      text: 'Picked up your brisket platter from Redwood Smokehouse. On my way!',
      timestamp: '7:26 PM',
    },
    {
      id: 'm-seed-2',
      sender: 'courier',
      text: 'Dropped off on the porch bench as requested. Enjoy!',
      timestamp: '7:39 PM',
    },
  ],
  customerRating: 5,
};

function formatNowTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function App() {
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [activeView, setActiveView] = useState<AppView>('storefront');
  const [deliveryAddress, setDeliveryAddress] = useState<string>(
    '401 Congress Ave, Apt 6B, Austin, TX 78701'
  );
  const [selectedRestaurant, setSelectedRestaurant] =
    useState<Restaurant | null>(null);

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [orders, setOrders] = useState<OrderRecord[]>([SEED_PAST_ORDER]);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [simulationSpeed, setSimulationSpeed] = useState<1 | 3>(1);

  const [isPromoBannerVisible, setIsPromoBannerVisible] = useState(true);
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(null);

  const [pendingQuickAddConflict, setPendingQuickAddConflict] = useState<{
    item: CartItem;
    existingRestaurantName: string;
  } | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2800);
    return () => clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    const handleQuotaExceeded = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    };
  }, []);

  const cartRestaurant = useMemo(() => {
    if (cartItems.length === 0) return null;
    return (
      RESTAURANTS.find((r) => r.id === cartItems[0].restaurantId) ?? null
    );
  }, [cartItems]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, entry) => sum + entry.quantity, 0),
    [cartItems]
  );

  const cartSubtotal = useMemo(
    () =>
      cartItems.reduce(
        (sum, entry) =>
          sum + (entry.item.price + entry.extraPrice) * entry.quantity,
        0
      ),
    [cartItems]
  );

  const activeOrder = useMemo(() => {
    if (activeOrderId) {
      return orders.find((o) => o.id === activeOrderId) ?? null;
    }
    return orders.find((o) => o.status !== 'delivered') ?? null;
  }, [orders, activeOrderId]);

  const handleAddToCart = useCallback(
    (newItem: CartItem, replaceExisting = false) => {
      setCartItems((prev) => {
        if (replaceExisting) return [newItem];
        const newChoicesKey = JSON.stringify(newItem.selectedChoices);
        const matchIdx = prev.findIndex(
          (entry) =>
            entry.restaurantId === newItem.restaurantId &&
            entry.item.id === newItem.item.id &&
            JSON.stringify(entry.selectedChoices) === newChoicesKey &&
            entry.specialNote === newItem.specialNote
        );
        if (matchIdx >= 0) {
          return prev.map((entry, idx) =>
            idx === matchIdx
              ? {...entry, quantity: entry.quantity + newItem.quantity}
              : entry
          );
        }
        return [...prev, newItem];
      });
      showToast(`Added ${newItem.quantity}x ${newItem.item.name} to cart`);
    },
    [showToast]
  );

  const handleQuickAddDish = useCallback(
    (restaurant: Restaurant, dish: MenuItem) => {
      const defaults: Record<string, string> = {};
      dish.options?.forEach((group) => {
        if (group.choices.length > 0) {
          defaults[group.label] = group.choices[0].name;
        }
      });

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

      if (cartRestaurant && cartRestaurant.id !== restaurant.id) {
        setPendingQuickAddConflict({
          item: newCartItem,
          existingRestaurantName: cartRestaurant.name,
        });
        return;
      }

      handleAddToCart(newCartItem, false);
    },
    [cartRestaurant, handleAddToCart]
  );

  const handleUpdateQuantity = useCallback(
    (cartItemId: string, delta: number) => {
      setCartItems((prev) =>
        prev
          .map((item) =>
            item.cartItemId === cartItemId
              ? {...item, quantity: item.quantity + delta}
              : item
          )
          .filter((item) => item.quantity > 0)
      );
    },
    []
  );

  const handleRemoveItem = useCallback((cartItemId: string) => {
    setCartItems((prev) =>
      prev.filter((item) => item.cartItemId !== cartItemId)
    );
  }, []);

  const createAndActivateOrder = useCallback(
    (params: {
      restaurant: Restaurant;
      items: CartItem[];
      tipAmount: number;
      dropoffAddress: string;
      dropoffNote: string;
      dropoffOption: 'Leave at door' | 'Meet at door' | 'Meet at lobby';
      discountAmount?: number;
      effectiveDeliveryFee?: number;
      initialStatus?: OrderStatus;
      initialProgress?: number;
    }) => {
      const subtotal = params.items.reduce(
        (sum, e) => sum + (e.item.price + e.extraPrice) * e.quantity,
        0
      );
      const deliveryFee =
        params.effectiveDeliveryFee ?? params.restaurant.deliveryFee;
      const serviceFee = Math.max(1.49, Number((subtotal * 0.08).toFixed(2)));
      const discount = params.discountAmount ?? 0;
      const total = Math.max(
        0,
        subtotal - discount + deliveryFee + serviceFee + params.tipAmount
      );
      const courier =
        SAMPLE_COURIERS[Math.floor(Math.random() * SAMPLE_COURIERS.length)];
      const orderId = `NE-${Math.floor(4000 + Math.random() * 5900)}`;

      const newOrder: OrderRecord = {
        id: orderId,
        restaurant: params.restaurant,
        items: params.items,
        subtotal,
        deliveryFee,
        serviceFee,
        tipAmount: params.tipAmount,
        total,
        dropoffAddress:
          params.dropoffAddress || params.restaurant.defaultDropoff.address,
        dropoffNote: params.dropoffNote,
        dropoffOption: params.dropoffOption,
        status: params.initialStatus ?? 'confirmed',
        courier,
        progress: params.initialProgress ?? 0,
        routePath: params.restaurant.routeWaypoints,
        placedAt: `Today · ${formatNowTime()}`,
        messages: [
          {
            id: `msg-${Date.now()}`,
            sender: 'courier',
            text: `Hi! I'm ${courier.name}, assigned to deliver your ${params.restaurant.name} order.`,
            timestamp: formatNowTime(),
          },
        ],
      };

      setOrders((prev) => [newOrder, ...prev]);
      setActiveOrderId(orderId);
      setActiveView('tracker');
      return newOrder;
    },
    []
  );

  const handlePlaceOrder = useCallback(
    (payload: {
      tipAmount: number;
      dropoffAddress: string;
      dropoffNote: string;
      dropoffOption: 'Leave at door' | 'Meet at door' | 'Meet at lobby';
      discountAmount: number;
      effectiveDeliveryFee: number;
    }) => {
      if (!cartRestaurant || cartItems.length === 0) return;
      createAndActivateOrder({
        restaurant: cartRestaurant,
        items: cartItems,
        tipAmount: payload.tipAmount,
        dropoffAddress: payload.dropoffAddress,
        dropoffNote: payload.dropoffNote,
        dropoffOption: payload.dropoffOption,
        discountAmount: payload.discountAmount,
        effectiveDeliveryFee: payload.effectiveDeliveryFee,
      });
      setCartItems([]);
      setAppliedPromoCode(null);
      setIsCartOpen(false);
      showToast('Order placed! Tracking your deliverer live.');
    },
    [cartRestaurant, cartItems, createAndActivateOrder, showToast]
  );

  const handleClaimPromo = useCallback(
    (offer: PromoOffer) => {
      setAppliedPromoCode(offer.code);
      if (offer.restaurantId) {
        const target = RESTAURANTS.find((r) => r.id === offer.restaurantId);
        if (target) {
          setSelectedRestaurant(target);
          setActiveView('storefront');
        }
      }
      showToast(`Promo code ${offer.code} applied to your checkout`);
    },
    [showToast]
  );

  const handleLaunchSampleOrder = useCallback(() => {
    const sampleRest = RESTAURANTS[0];
    createAndActivateOrder({
      restaurant: sampleRest,
      items: [
        {
          cartItemId: `sample-${Date.now()}`,
          restaurantId: sampleRest.id,
          restaurantName: sampleRest.name,
          item: sampleRest.menu[0],
          quantity: 1,
          selectedChoices: {
            Preparation: 'Classic Double',
            'Side Pairing': 'Sea Salt Shoestring Fries (+$3.95)',
          },
          extraPrice: 3.95,
          specialNote: 'Extra pickles on the side',
        },
      ],
      tipAmount: 4.5,
      dropoffAddress: sampleRest.defaultDropoff.address,
      dropoffNote: 'Front lobby call box #602',
      dropoffOption: 'Leave at door',
      initialStatus: 'en_route',
      initialProgress: 0.25,
    });
  }, [createAndActivateOrder]);

  // Live simulation loop for active delivery movement & automatic proximity alert
  useEffect(() => {
    const interval = setInterval(() => {
      setOrders((prevOrders) =>
        prevOrders.map((order) => {
          if (order.status === 'delivered') return order;

          if (order.status === 'confirmed') {
            return {...order, status: 'preparing'};
          }
          if (order.status === 'preparing') {
            return {
              ...order,
              status: 'picked_up',
              progress: 0.04,
              messages: [
                ...order.messages,
                {
                  id: `msg-pu-${Date.now()}`,
                  sender: 'courier',
                  text: `Picked up your order from ${order.restaurant.name}. Heading your way!`,
                  timestamp: formatNowTime(),
                },
              ],
            };
          }

          const step = simulationSpeed === 3 ? 0.08 : 0.025;
          const nextProgress = Math.min(1, order.progress + step);
          const nextPos = interpolatePathPosition(
            order.routePath,
            nextProgress
          );
          const dist = haversineDistanceMiles(
            nextPos,
            order.restaurant.defaultDropoff.coordinates
          );

          let nextStatus: OrderStatus = 'en_route';
          const extraMessages = [...order.messages];

          if (nextProgress >= 1) {
            nextStatus = 'delivered';
            extraMessages.push({
              id: `msg-del-${Date.now()}`,
              sender: 'courier',
              text: `Delivered (${order.dropoffOption}). Thank you for ordering with Norna Eats!`,
              timestamp: formatNowTime(),
            });
          } else if (dist <= 0.28 || nextProgress >= 0.78) {
            nextStatus = 'nearby';
            if (order.status !== 'nearby') {
              extraMessages.push({
                id: `msg-near-${Date.now()}`,
                sender: 'courier',
                text: "I'm just around the corner—less than 2 minutes away!",
                timestamp: formatNowTime(),
              });
            }
          }

          return {
            ...order,
            progress: nextProgress,
            status: nextStatus,
            messages: extraMessages,
          };
        })
      );
    }, 1500);

    return () => clearInterval(interval);
  }, [simulationSpeed]);

  const handleUpdateRoutePath = useCallback(
    (orderId: string, path: LatLngLiteral[]) => {
      if (path.length < 2) return;
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? {...o, routePath: path} : o))
      );
    },
    []
  );

  const handleAddExtraTip = useCallback(
    (orderId: string, extraAmount: number) => {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                tipAmount: Number((o.tipAmount + extraAmount).toFixed(2)),
                total: Number((o.total + extraAmount).toFixed(2)),
                messages: [
                  ...o.messages,
                  {
                    id: `msg-tip-${Date.now()}`,
                    sender: 'courier',
                    text: `Thank you so much for the extra $${extraAmount.toFixed(2)} tip! Really appreciate it.`,
                    timestamp: formatNowTime(),
                  },
                ],
              }
            : o
        )
      );
      showToast(`Added $${extraAmount.toFixed(2)} tip for your deliverer`);
    },
    [showToast]
  );

  const handleSendMessage = useCallback((orderId: string, text: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              messages: [
                ...o.messages,
                {
                  id: `msg-c-${Date.now()}`,
                  sender: 'customer',
                  text,
                  timestamp: formatNowTime(),
                },
                {
                  id: `msg-r-${Date.now() + 1}`,
                  sender: 'courier',
                  text: 'Got it, thanks for the update! See you soon.',
                  timestamp: formatNowTime(),
                },
              ],
            }
          : o
      )
    );
  }, []);

  const handleRateOrder = useCallback(
    (orderId: string, rating: number) => {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? {...o, customerRating: rating} : o
        )
      );
      showToast(`Rated delivery ${rating}/5 stars`);
    },
    [showToast]
  );

  const handleSimulationControl = useCallback(
    (
      orderId: string,
      action: 'speed_1x' | 'speed_3x' | 'jump_near' | 'mark_delivered'
    ) => {
      if (action === 'speed_1x') {
        setSimulationSpeed(1);
        return;
      }
      if (action === 'speed_3x') {
        setSimulationSpeed(3);
        return;
      }

      setOrders((prev) =>
        prev.map((o) => {
          if (o.id !== orderId) return o;
          if (action === 'jump_near') {
            return {
              ...o,
              status: 'nearby',
              progress: 0.84,
              messages: [
                ...o.messages,
                {
                  id: `msg-jnear-${Date.now()}`,
                  sender: 'courier',
                  text: 'Just pulled onto your block—arriving in about 1 minute!',
                  timestamp: formatNowTime(),
                },
              ],
            };
          }
          return {
            ...o,
            status: 'delivered',
            progress: 1,
          };
        })
      );
    },
    []
  );

  const handleReorder = useCallback(
    (order: OrderRecord) => {
      setCartItems(order.items);
      setDeliveryAddress(order.dropoffAddress);
      setIsCartOpen(true);
    },
    []
  );

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 text-zinc-900">
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {isPromoBannerVisible && (
        <PromoBanner
          offer={PROMO_OFFERS[0]}
          appliedPromoCode={appliedPromoCode}
          onApplyCode={handleClaimPromo}
          onDismiss={() => setIsPromoBannerVisible(false)}
        />
      )}

      <Header
        activeView={activeView}
        onNavigate={setActiveView}
        cartCount={cartCount}
        cartSubtotal={cartSubtotal}
        onOpenCart={() => setIsCartOpen(true)}
        hasActiveOrder={Boolean(activeOrder && activeOrder.status !== 'delivered')}
      />

      <div className="flex-1">
        {activeView === 'storefront' && (
          <StorefrontView
            restaurants={RESTAURANTS}
            sponsoredOffers={PROMO_OFFERS.slice(1, 3)}
            appliedPromoCode={appliedPromoCode}
            onClaimPromo={handleClaimPromo}
            onSelectRestaurant={setSelectedRestaurant}
            onQuickAddDish={handleQuickAddDish}
            cartItems={cartItems}
            onUpdateCartQuantity={handleUpdateQuantity}
            activeOrder={activeOrder}
            onOpenTracker={() => setActiveView('tracker')}
            deliveryAddress={deliveryAddress}
            onChangeDeliveryAddress={setDeliveryAddress}
          />
        )}

        {activeView === 'tracker' && (
          <OrderTrackerView
            activeOrder={activeOrder}
            quotaExceeded={quotaExceeded}
            onUpdateRoutePath={handleUpdateRoutePath}
            onAddExtraTip={handleAddExtraTip}
            onSendMessage={handleSendMessage}
            onRateOrder={handleRateOrder}
            onSimulationControl={handleSimulationControl}
            simulationSpeed={simulationSpeed}
            onLaunchSampleOrder={handleLaunchSampleOrder}
            onBackToRestaurants={() => setActiveView('storefront')}
            partnerOffer={PROMO_OFFERS[3]}
            appliedPromoCode={appliedPromoCode}
            onClaimPromo={handleClaimPromo}
          />
        )}

        {activeView === 'orders' && (
          <OrdersHistoryView
            orders={orders}
            onTrackOrder={(orderId) => {
              setActiveOrderId(orderId);
              setActiveView('tracker');
            }}
            onReorder={handleReorder}
            onBrowseRestaurants={() => setActiveView('storefront')}
          />
        )}
      </div>

      {/* Minimalist Footer */}
      <footer className="border-t border-zinc-200 bg-white mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p className="font-medium text-zinc-700">
            Norna Eats & Delivery · American Neighborhood Food Delivery
          </p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setActiveView('storefront')}
              className="hover:text-zinc-900"
            >
              Restaurants
            </button>
            <button
              type="button"
              onClick={() => setActiveView('tracker')}
              className="hover:text-zinc-900"
            >
              Live Map
            </button>
            <button
              type="button"
              onClick={() => setActiveView('orders')}
              className="hover:text-zinc-900"
            >
              Orders
            </button>
          </div>
        </div>
      </footer>

      {/* Menu Modal */}
      {selectedRestaurant && (
        <RestaurantMenuModal
          restaurant={selectedRestaurant}
          onClose={() => setSelectedRestaurant(null)}
          onAddToCart={handleAddToCart}
          cartItems={cartItems}
          onUpdateCartQuantity={handleUpdateQuantity}
          onOpenCart={() => setIsCartOpen(true)}
          existingCartRestaurantId={cartRestaurant?.id ?? null}
          existingCartRestaurantName={cartRestaurant?.name ?? null}
        />
      )}

      {/* Quick-Add Cart Conflict Dialog */}
      {pendingQuickAddConflict && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Replace existing cart"
        >
          <div className="bg-white border border-zinc-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h2 className="text-lg font-display font-bold text-zinc-900">
              Start a new cart?
            </h2>
            <p className="text-sm text-zinc-600 leading-relaxed">
              Your cart currently has items from{' '}
              <span className="font-semibold text-zinc-900">
                {pendingQuickAddConflict.existingRestaurantName}
              </span>
              . Replace them with{' '}
              <span className="font-semibold text-zinc-900">
                {pendingQuickAddConflict.item.item.name}
              </span>{' '}
              from{' '}
              <span className="font-semibold text-zinc-900">
                {pendingQuickAddConflict.item.restaurantName}
              </span>
              ?
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setPendingQuickAddConflict(null)}
                className="px-4 py-2 rounded-lg border border-zinc-200 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
              >
                Keep Current
              </button>
              <button
                type="button"
                onClick={() => {
                  handleAddToCart(pendingQuickAddConflict.item, true);
                  setPendingQuickAddConflict(null);
                }}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors"
              >
                Replace Cart
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Slide-over Cart & Tipping Checkout Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        restaurant={cartRestaurant}
        deliveryAddress={deliveryAddress}
        onChangeDeliveryAddress={setDeliveryAddress}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
        promoOffers={PROMO_OFFERS}
        appliedPromoCode={appliedPromoCode}
        onApplyPromoCode={setAppliedPromoCode}
        onPlaceOrder={handlePlaceOrder}
      />

      {/* Non-intrusive Toast */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 bg-zinc-900 text-white text-xs font-medium px-4 py-3 rounded-xl shadow-lg border border-zinc-800"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
