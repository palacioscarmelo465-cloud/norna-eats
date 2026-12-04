import {
  CourierProfile,
  LatLngLiteral,
  PromoOffer,
  Restaurant,
} from '../types/delivery';

export const SAMPLE_COURIERS: CourierProfile[] = [
  {
    id: 'courier-marcus',
    name: 'Marcus Vance',
    rating: 4.97,
    totalDeliveries: 1428,
    vehicle: 'Red Honda Civic',
    licensePlate: 'TXN-4821',
    phone: '(512) 555-0194',
    avatarInitials: 'MV',
  },
  {
    id: 'courier-elena',
    name: 'Elena Rostova',
    rating: 4.94,
    totalDeliveries: 962,
    vehicle: 'Silver Toyota Prius',
    licensePlate: 'NYC-8834',
    phone: '(212) 555-0148',
    avatarInitials: 'ER',
  },
  {
    id: 'courier-devon',
    name: 'Devon Brooks',
    rating: 4.99,
    totalDeliveries: 2105,
    vehicle: 'Crimson Cargo E-Bike',
    licensePlate: 'CHI-209',
    phone: '(312) 555-0172',
    avatarInitials: 'DB',
  },
];

export const RESTAURANTS: Restaurant[] = [
  {
    id: 'ironclad-burger',
    name: 'Ironclad Burger Co.',
    cuisine: 'Burgers',
    city: 'Austin, TX',
    neighborhood: 'South Congress',
    address: '1408 S Congress Ave, Austin, TX 78704',
    rating: 4.8,
    reviewCount: 640,
    etaMinutes: [16, 24],
    deliveryFee: 1.99,
    imageUrl: `${import.meta.env.BASE_URL}src/assets/images/hero_american_feast_1796400290265.jpg`,
    coordinates: {lat: 30.2492, lng: -97.7498},
    defaultDropoff: {
      label: 'Downtown Austin Loft',
      address: '401 Congress Ave, Apt 6B, Austin, TX 78701',
      coordinates: {lat: 30.2665, lng: -97.7435},
    },
    routeWaypoints: [
      {lat: 30.2492, lng: -97.7498},
      {lat: 30.2524, lng: -97.7489},
      {lat: 30.2556, lng: -97.7481},
      {lat: 30.2591, lng: -97.7469},
      {lat: 30.2624, lng: -97.7453},
      {lat: 30.2649, lng: -97.7442},
      {lat: 30.2665, lng: -97.7435},
    ],
    menu: [
      {
        id: 'ic-double-smash',
        name: 'Double Ironclad Smash Burger',
        description:
          'Two seared dry-aged beef patties, aged Tillamook cheddar, crisp iceberg, red onion, house dill pickles, and toasted sesame brioche.',
        price: 14.5,
        category: 'Signature Burgers',
        popular: true,
        calories: 840,
        options: [
          {
            label: 'Preparation',
            required: true,
            choices: [
              {name: 'Classic Double', priceDelta: 0},
              {name: 'Triple Patty (+$3.50)', priceDelta: 3.5},
              {name: 'Bacon & Jalapeño (+$2.25)', priceDelta: 2.25},
            ],
          },
          {
            label: 'Side Pairing',
            required: true,
            choices: [
              {name: 'Burger Only', priceDelta: 0},
              {name: 'Sea Salt Shoestring Fries (+$3.95)', priceDelta: 3.95},
              {name: 'Crispy Onion Rings (+$4.50)', priceDelta: 4.5},
            ],
          },
        ],
      },
      {
        id: 'ic-truffle-melt',
        name: 'Black Garlic & Swiss Patty Melt',
        description:
          'Caramelized sweet onions, melted Swiss, black garlic aioli on grilled sourdough rye.',
        price: 15.25,
        category: 'Signature Burgers',
        popular: true,
        calories: 790,
      },
      {
        id: 'ic-crispy-fries',
        name: 'Tallow Sea Salt Fries',
        description:
          'Hand-cut Idaho potatoes fried crisp with flaky sea salt and roasted garlic ketchup.',
        price: 4.95,
        category: 'Sides',
        calories: 410,
      },
      {
        id: 'ic-vanilla-shake',
        name: 'Madagascar Vanilla Bean Shake',
        description:
          'Hand-spun Texas creamery ice cream topped with whipped cream.',
        price: 6.5,
        category: 'Drinks',
        calories: 560,
      },
    ],
  },
  {
    id: 'redwood-smokehouse',
    name: 'Redwood Smokehouse BBQ',
    cuisine: 'BBQ',
    city: 'Austin, TX',
    neighborhood: 'East Cesar Chavez',
    address: '2114 E Cesar Chavez St, Austin, TX 78702',
    rating: 4.9,
    reviewCount: 892,
    etaMinutes: [22, 32],
    deliveryFee: 2.49,
    imageUrl: `${import.meta.env.BASE_URL}src/assets/images/restaurant_smokehouse_bbq_1796400290937.jpg`,
    coordinates: {lat: 30.2546, lng: -97.7204},
    defaultDropoff: {
      label: 'Downtown Austin Loft',
      address: '401 Congress Ave, Apt 6B, Austin, TX 78701',
      coordinates: {lat: 30.2665, lng: -97.7435},
    },
    routeWaypoints: [
      {lat: 30.2546, lng: -97.7204},
      {lat: 30.2569, lng: -97.7256},
      {lat: 30.2598, lng: -97.7312},
      {lat: 30.2625, lng: -97.7368},
      {lat: 30.2648, lng: -97.7409},
      {lat: 30.2665, lng: -97.7435},
    ],
    menu: [
      {
        id: 'rw-brisket-platter',
        name: '14-Hour Post Oak Brisket & Rib Platter',
        description:
          'Prime sliced beef brisket and glazed St. Louis pork ribs with pickled red onions, house espresso BBQ sauce, and Texas toast.',
        price: 24.95,
        category: 'Smokehouse Platters',
        popular: true,
        calories: 1120,
        options: [
          {
            label: 'Brisket Cut',
            required: true,
            choices: [
              {name: 'Moist (Fatty)', priceDelta: 0},
              {name: 'Lean Flat', priceDelta: 0},
              {name: 'Half & Half', priceDelta: 0},
            ],
          },
        ],
      },
      {
        id: 'rw-pulled-pork',
        name: 'Hickory Pulled Pork Sandwich',
        description:
          'Slow-smoked pork shoulder piled on buttered brioche with apple cider slaw and bread-and-butter pickles.',
        price: 13.75,
        category: 'Sandwiches',
        calories: 690,
      },
      {
        id: 'rw-mac-cheese',
        name: 'Smoked Gouda Mac & Cheese',
        description:
          'Cavatappi pasta folded in aged cheddar and smoked gouda sauce with toasted herb breadcrumbs.',
        price: 6.95,
        category: 'Sides',
        popular: true,
        calories: 520,
      },
      {
        id: 'rw-sweet-tea',
        name: 'Peach Mint Iced Tea',
        description: 'Fresh-brewed black tea lightly sweetened with Texas hill country peach.',
        price: 3.75,
        category: 'Drinks',
        calories: 120,
      },
    ],
  },
  {
    id: 'bleecker-sourdough',
    name: 'Bleecker St. Sourdough Pizza',
    cuisine: 'Pizza',
    city: 'New York, NY',
    neighborhood: 'West Village',
    address: '284 Bleecker St, New York, NY 10014',
    rating: 4.8,
    reviewCount: 1140,
    etaMinutes: [18, 28],
    deliveryFee: 1.49,
    imageUrl: `${import.meta.env.BASE_URL}src/assets/images/restaurant_ny_pizza_1796400290285.jpg`,
    coordinates: {lat: 40.7324, lng: -74.0033},
    defaultDropoff: {
      label: 'SoHo Residence',
      address: '118 Mercer St, Floor 4, New York, NY 10012',
      coordinates: {lat: 40.7243, lng: -73.9985},
    },
    routeWaypoints: [
      {lat: 40.7324, lng: -74.0033},
      {lat: 40.7306, lng: -74.0021},
      {lat: 40.7289, lng: -74.0008},
      {lat: 40.7268, lng: -73.9999},
      {lat: 40.7252, lng: -73.9991},
      {lat: 40.7243, lng: -73.9985},
    ],
    menu: [
      {
        id: 'bl-cup-char-pep',
        name: 'Cup & Char Pepperoni Sourdough Pie',
        description:
          '48-hour naturally leavened crust, crushed San Marzano tomatoes, aged mozzarella, crispy Ezzo pepperoni cups, and fresh sweet basil.',
        price: 21.0,
        category: 'Wood-Fired Pies',
        popular: true,
        calories: 1260,
        options: [
          {
            label: 'Pie Size',
            required: true,
            choices: [
              {name: '14-inch Classic', priceDelta: 0},
              {name: '18-inch Brooklyn Large (+$6.00)', priceDelta: 6.0},
            ],
          },
          {
            label: 'Finish',
            choices: [
              {name: 'Calabrian Chili Honey (+$1.50)', priceDelta: 1.5},
              {name: 'Extra Fresh Basil', priceDelta: 0},
            ],
          },
        ],
      },
      {
        id: 'bl-vodka-burrata',
        name: 'Spicy Vodka & Burrata Pie',
        description:
          'Slow-simmered tomato cream sauce, stracciatella burrata, Parmigiano Reggiano, and Calabrian chili oil.',
        price: 22.5,
        category: 'Wood-Fired Pies',
        calories: 1180,
      },
      {
        id: 'bl-garlic-knots',
        name: 'Brown Butter Garlic Knots (6 pcs)',
        description:
          'Baked sourdough knots brushed with roasted garlic butter, parsley, and side marinara.',
        price: 7.5,
        category: 'Starters',
        calories: 480,
      },
      {
        id: 'bl-aranciata',
        name: 'Blood Orange Sparkling Soda',
        description: 'Crisp Italian blood orange sparkling citrus soda.',
        price: 3.95,
        category: 'Drinks',
        calories: 130,
      },
    ],
  },
  {
    id: 'silverlake-taqueria',
    name: 'Silverlake Baja Taqueria',
    cuisine: 'Tacos',
    city: 'Los Angeles, CA',
    neighborhood: 'Silver Lake',
    address: '3512 Sunset Blvd, Los Angeles, CA 90026',
    rating: 4.7,
    reviewCount: 530,
    etaMinutes: [15, 22],
    deliveryFee: 0.99,
    imageUrl: `${import.meta.env.BASE_URL}src/assets/images/restaurant_la_tacos_1796400290529.jpg`,
    coordinates: {lat: 34.0886, lng: -118.2768},
    defaultDropoff: {
      label: 'Echo Park Studio',
      address: '1620 Echo Park Ave, Los Angeles, CA 90026',
      coordinates: {lat: 34.0781, lng: -118.2586},
    },
    routeWaypoints: [
      {lat: 34.0886, lng: -118.2768},
      {lat: 34.0861, lng: -118.2724},
      {lat: 34.0837, lng: -118.2681},
      {lat: 34.0815, lng: -118.2643},
      {lat: 34.0796, lng: -118.2611},
      {lat: 34.0781, lng: -118.2586},
    ],
    menu: [
      {
        id: 'sl-trio-tacos',
        name: 'Asada & Crispy Baja Taco Trio',
        description:
          'Two charcoal-grilled prime carne asada tacos with avocado salsa plus one crispy beer-battered Pacific cod taco on heirloom corn tortillas.',
        price: 15.75,
        category: 'Taco Plates',
        popular: true,
        calories: 710,
        options: [
          {
            label: 'Salsa Heat',
            required: true,
            choices: [
              {name: 'Salsa Verde (Mild)', priceDelta: 0},
              {name: 'Roasted Chile de Árbol (Hot)', priceDelta: 0},
              {name: 'Both on the Side', priceDelta: 0},
            ],
          },
        ],
      },
      {
        id: 'sl-california-burrito',
        name: 'SoCal Carne Asada Burrito',
        description:
          'Grilled skirt steak, crisp potatoes, Oaxaca cheese, guacamole, and pico de gallo wrapped in a charred flour tortilla.',
        price: 14.5,
        category: 'Burritos',
        popular: true,
        calories: 920,
      },
      {
        id: 'sl-guac-chips',
        name: 'Heirloom Tortilla Chips & Guacamole',
        description: 'Smashed Hass avocado, lime, serrano, cilantro, and sea salt.',
        price: 8.25,
        category: 'Sides',
        calories: 440,
      },
      {
        id: 'sl-horchata',
        name: 'Cinnamon Oat Horchata',
        description: 'Cold-steeped rice and toasted oat milk with Ceylon cinnamon.',
        price: 4.5,
        category: 'Drinks',
        calories: 210,
      },
    ],
  },
  {
    id: 'fulton-hot-chicken',
    name: 'Fulton Hot Chicken',
    cuisine: 'Chicken',
    city: 'Chicago, IL',
    neighborhood: 'Fulton Market',
    address: '842 W Fulton Market, Chicago, IL 60607',
    rating: 4.9,
    reviewCount: 785,
    etaMinutes: [14, 21],
    deliveryFee: 1.99,
    imageUrl: `${import.meta.env.BASE_URL}src/assets/images/restaurant_chicago_chicken_1796400290458.jpg`,
    coordinates: {lat: 41.8867, lng: -87.6494},
    defaultDropoff: {
      label: 'River North Office',
      address: '350 N Orleans St, Suite 410, Chicago, IL 60654',
      coordinates: {lat: 41.8886, lng: -87.6368},
    },
    routeWaypoints: [
      {lat: 41.8867, lng: -87.6494},
      {lat: 41.8871, lng: -87.6462},
      {lat: 41.8875, lng: -87.6431},
      {lat: 41.888, lng: -87.6401},
      {lat: 41.8884, lng: -87.6382},
      {lat: 41.8886, lng: -87.6368},
    ],
    menu: [
      {
        id: 'fh-hot-sando',
        name: 'Nashville Hot Brioche Sandwich',
        description:
          'Buttermilk-brined crispy chicken thigh glazed in spiced cayenne oil, house dill pickles, herb slaw, and comeback sauce on warm brioche.',
        price: 13.95,
        category: 'Sandwiches',
        popular: true,
        calories: 780,
        options: [
          {
            label: 'Heat Level',
            required: true,
            choices: [
              {name: 'Classic Mild', priceDelta: 0},
              {name: 'Nashville Medium', priceDelta: 0},
              {name: 'Fulton Hot', priceDelta: 0},
            ],
          },
        ],
      },
      {
        id: 'fh-tenders',
        name: 'Three-Piece Crispy Chicken Tenders',
        description:
          'Jumbo hand-breaded tenders served with toasted butter bread, pickles, and honey mustard.',
        price: 14.5,
        category: 'Plates',
        calories: 720,
      },
      {
        id: 'fh-crinkle-fries',
        name: 'Cajun Spiced Crinkle Fries',
        description: 'Golden crinkle-cut fries dusted in warm paprika and garlic salt.',
        price: 4.5,
        category: 'Sides',
        calories: 390,
      },
      {
        id: 'fh-lemonade',
        name: 'Pressed Ginger Lemonade',
        description: 'Fresh Meyer lemon juice with cold-pressed ginger root.',
        price: 4.25,
        category: 'Drinks',
        calories: 140,
      },
    ],
  },
  {
    id: 'harbor-harvest',
    name: 'Harbor Harvest Bowls',
    cuisine: 'Bowls',
    city: 'Boston, MA',
    neighborhood: 'Back Bay',
    address: '219 Newbury St, Boston, MA 02116',
    rating: 4.8,
    reviewCount: 418,
    etaMinutes: [15, 25],
    deliveryFee: 1.49,
    imageUrl: `${import.meta.env.BASE_URL}src/assets/images/restaurant_boston_bowl_1796400291861.jpg`,
    coordinates: {lat: 42.3497, lng: -71.0806},
    defaultDropoff: {
      label: 'Beacon Hill Brownstone',
      address: '74 Chestnut St, Boston, MA 02108',
      coordinates: {lat: 42.3571, lng: -71.0691},
    },
    routeWaypoints: [
      {lat: 42.3497, lng: -71.0806},
      {lat: 42.3514, lng: -71.0781},
      {lat: 42.3532, lng: -71.0753},
      {lat: 42.3549, lng: -71.0728},
      {lat: 42.3561, lng: -71.0708},
      {lat: 42.3571, lng: -71.0691},
    ],
    menu: [
      {
        id: 'hh-salmon-bowl',
        name: 'Seared Atlantic Salmon & Avocado Bowl',
        description:
          'Pan-seared wild salmon, tri-color quinoa, roasted sweet potato, edamame, baby arugula, radish, and toasted sesame ginger dressing.',
        price: 17.95,
        category: 'Warm Grain Bowls',
        popular: true,
        calories: 640,
        options: [
          {
            label: 'Base Grain',
            required: true,
            choices: [
              {name: 'Tri-Color Quinoa & Arugula', priceDelta: 0},
              {name: 'Brown Jasmine Rice', priceDelta: 0},
              {name: 'All Greens (Low Carb)', priceDelta: 0},
            ],
          },
        ],
      },
      {
        id: 'hh-chicken-harvest',
        name: 'Herb-Roasted Chicken & Farro Bowl',
        description:
          'Free-range chicken breast, warm farro, Honeycrisp apple, roasted squash, toasted pecans, and cider vinaigrette.',
        price: 15.5,
        category: 'Warm Grain Bowls',
        calories: 590,
      },
      {
        id: 'hh-miso-broth',
        name: 'Ginger Scallion Miso Cup',
        description: 'Warm organic white miso broth with scallions and wakame.',
        price: 4.5,
        category: 'Sides',
        calories: 90,
      },
      {
        id: 'hh-matcha',
        name: 'Sparkling Yuzu Green Tea',
        description: 'Unsweetened ceremonial sencha infused with bright yuzu citrus.',
        price: 4.25,
        category: 'Drinks',
        calories: 15,
      },
    ],
  },
];

export const PROMO_OFFERS: PromoOffer[] = [
  {
    code: 'NORNAFREE',
    title: 'Free delivery across all US kitchens on orders $25+',
    subtitle: 'Valid on your next delivery order across Austin, NYC, LA, Chicago, and Boston.',
    sponsorLabel: 'Norna Eats Partner Perk',
    discountType: 'free_delivery',
    amount: 0,
    minSubtotal: 25,
  },
  {
    code: 'BRISKET5',
    title: '$5.00 off Redwood Smokehouse BBQ platters',
    subtitle: 'Slow-smoked 14-hour Texas brisket and St. Louis ribs. Min. order $25.',
    sponsorLabel: 'Sponsored · Redwood Smokehouse',
    restaurantId: 'redwood-smokehouse',
    discountType: 'flat_off',
    amount: 5,
    minSubtotal: 25,
    imageUrl: `${import.meta.env.BASE_URL}src/assets/images/restaurant_smokehouse_bbq_1796400290937.jpg`,
  },
  {
    code: 'PIZZA15',
    title: '15% off Bleecker St. Sourdough Pies',
    subtitle: '48-hour naturally leavened New York sourdough pizzas. Min. order $20.',
    sponsorLabel: 'Sponsored · Bleecker St. Sourdough',
    restaurantId: 'bleecker-sourdough',
    discountType: 'percent_off',
    amount: 15,
    minSubtotal: 20,
    imageUrl: `${import.meta.env.BASE_URL}src/assets/images/restaurant_ny_pizza_1796400290285.jpg`,
  },
  {
    code: 'HARBOR15',
    title: '15% off Harbor Harvest Bowls on your next order',
    subtitle: 'Wild Atlantic salmon, roasted sweet potato, and sesame grain bowls. Min. $15.',
    sponsorLabel: 'Sponsored · Harbor Harvest Bowls',
    restaurantId: 'harbor-harvest',
    discountType: 'percent_off',
    amount: 15,
    minSubtotal: 15,
    imageUrl: `${import.meta.env.BASE_URL}src/assets/images/restaurant_boston_bowl_1796400291861.jpg`,
  },
];

export function haversineDistanceMiles(
  a: LatLngLiteral,
  b: LatLngLiteral
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 3958.8; // Earth radius in miles
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function interpolatePathPosition(
  path: LatLngLiteral[],
  progress: number
): LatLngLiteral {
  if (path.length === 0) return {lat: 30.2665, lng: -97.7435};
  if (path.length === 1 || progress <= 0) return path[0];
  if (progress >= 1) return path[path.length - 1];

  const totalSegments = path.length - 1;
  const exactIndex = progress * totalSegments;
  const idx = Math.min(Math.floor(exactIndex), totalSegments - 1);
  const t = exactIndex - idx;

  const p1 = path[idx];
  const p2 = path[idx + 1];

  return {
    lat: p1.lat + (p2.lat - p1.lat) * t,
    lng: p1.lng + (p2.lng - p1.lng) * t,
  };
}
