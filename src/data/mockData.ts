/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Restaurant, PromoCode, Rider } from '../types';

export const INITIAL_RESTAURANTS: Restaurant[] = [
  {
    id: 'rest-1',
    name: 'Zambezi Bream & Grill',
    cuisine: 'Traditional Zambian, Seafood',
    rating: 4.8,
    reviewsCount: 124,
    deliveryTime: '25-35 mins',
    deliveryFee: 15,
    image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    logo: '🐟',
    featured: true,
    menu: [
      {
        id: 'menu-1-1',
        name: 'Fresh Grilled Zambezi Bream',
        description: 'Locally caught whole bream fish, grilled with secret spices, served with fresh tomato-onion gravy.',
        price: 95.0,
        image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=600&auto=format&fit=crop&q=60',
        category: 'Platters',
        isAvailable: true,
        rating: 4.9,
        reviewsCount: 78
      },
      {
        id: 'menu-1-2',
        name: 'Traditional Nshima with Village Chicken',
        description: 'Authentic local free-range village chicken stewed slowly, served with fluffy nshima and rape vegetables in peanut sauce.',
        price: 85.0,
        image: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=600&auto=format&fit=crop&q=60',
        category: 'Platters',
        isAvailable: true,
        rating: 4.8,
        reviewsCount: 43
      },
      {
        id: 'menu-1-3',
        name: 'Beef Stew & Chibwantu',
        description: 'Tender beef chunks cooked in natural juices, served with fresh vegetables and nshima.',
        price: 75.0,
        image: 'https://images.unsplash.com/photo-1547928500-30013b3d1163?w=600&auto=format&fit=crop&q=60',
        category: 'Platters',
        isAvailable: true,
        rating: 4.6,
        reviewsCount: 22
      },
      {
        id: 'menu-1-4',
        name: 'Munkoyo Drink (Traditional)',
        description: 'Local refreshing fermented root beverage, sweet and perfectly chilled.',
        price: 20.0,
        image: 'https://images.unsplash.com/photo-1541658016709-82535e94bc69?w=600&auto=format&fit=crop&q=60',
        category: 'Beverages',
        isAvailable: true,
        rating: 4.7,
        reviewsCount: 51
      }
    ]
  },
  {
    id: 'rest-2',
    name: 'Mongu Royal Pizza & Burger',
    cuisine: 'Fast Food, Pizza, Burgers',
    rating: 4.6,
    reviewsCount: 98,
    deliveryTime: '20-30 mins',
    deliveryFee: 10,
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    logo: '🍕',
    featured: true,
    menu: [
      {
        id: 'menu-2-1',
        name: 'Barotse Feast Pizza',
        description: 'Loaded with seasoned beef, spicy sausage, sweet bell peppers, red onions, and mozzarella cheese.',
        price: 110.0,
        image: 'https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?w=600&auto=format&fit=crop&q=60',
        category: 'Pizza',
        isAvailable: true,
        rating: 4.7,
        reviewsCount: 62
      },
      {
        id: 'menu-2-2',
        name: 'Double Cheeseburger & Fries',
        description: 'Two flame-grilled beef patties, cheddar cheese, fresh lettuce, tomato, and Royal sauce on a toasted sesame bun.',
        price: 70.0,
        image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=60',
        category: 'Burgers',
        isAvailable: true,
        rating: 4.5,
        reviewsCount: 30
      },
      {
        id: 'menu-2-3',
        name: 'Peri-Peri Loaded Chicken Wings',
        description: '8 pieces of crispy wings tossed in spicy house peri-peri sauce, served with garlic dip.',
        price: 65.0,
        image: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=600&auto=format&fit=crop&q=60',
        category: 'Sides',
        isAvailable: true,
        rating: 4.6,
        reviewsCount: 45
      },
      {
        id: 'menu-2-4',
        name: 'Chilled Sweet Maheu',
        description: 'Creamy, energetic local maize-based malt beverage. Plain or banana flavored.',
        price: 18.0,
        image: 'https://images.unsplash.com/photo-1553530979-7ee52a2670c4?w=600&auto=format&fit=crop&q=60',
        category: 'Beverages',
        isAvailable: true,
        rating: 4.4,
        reviewsCount: 15
      }
    ]
  },
  {
    id: 'rest-3',
    name: 'Sefula Delights',
    cuisine: 'Traditional African, Grill',
    rating: 4.5,
    reviewsCount: 56,
    deliveryTime: '30-40 mins',
    deliveryFee: 12,
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    logo: '🍗',
    featured: false,
    menu: [
      {
        id: 'menu-3-1',
        name: 'Charcoal Grilled T-Bone Steak',
        description: 'Generous T-bone cut grilled over real charcoal, served with nshima, sheba sauce, and impwa (local eggplants).',
        price: 120.0,
        image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop&q=60',
        category: 'Grill',
        isAvailable: true,
        rating: 4.7,
        reviewsCount: 29
      },
      {
        id: 'menu-3-2',
        name: 'Spiced Goat Stew',
        description: 'Slow-cooked local farm goat in aromatic ginger, garlic, and tomato broth, served with nshima.',
        price: 90.0,
        image: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=600&auto=format&fit=crop&q=60',
        category: 'Platters',
        isAvailable: true,
        rating: 4.4,
        reviewsCount: 18
      },
      {
        id: 'menu-3-3',
        name: 'Zambian Pumpkin Leaves in Peanut Sauce (Chibwabwa)',
        description: 'Tender pumpkin leaves cooked with groundnuts (peanuts), tomatoes, and traditional potash.',
        price: 35.0,
        image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&auto=format&fit=crop&q=60',
        category: 'Vegetarian',
        isAvailable: true,
        rating: 4.8,
        reviewsCount: 12
      }
    ]
  },
  {
    id: 'rest-4',
    name: 'Alendo Shakes & Shawarma',
    cuisine: 'Snacks, Middle Eastern, Shakes',
    rating: 4.7,
    reviewsCount: 73,
    deliveryTime: '15-25 mins',
    deliveryFee: 8,
    image: 'https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    logo: '🌯',
    featured: false,
    menu: [
      {
        id: 'menu-4-1',
        name: 'Jumbo Chicken Shawarma Wrap',
        description: 'Spit-roasted sliced chicken wrapped in flatbread with cabbage, cucumbers, and special garlic mayo sauce.',
        price: 55.0,
        image: 'https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=600&auto=format&fit=crop&q=60',
        category: 'Wraps',
        isAvailable: true,
        rating: 4.8,
        reviewsCount: 42
      },
      {
        id: 'menu-4-2',
        name: 'Beef Shawarma Pita',
        description: 'Succulent seasoned beef stuffed in warm pita pocket with fresh veggies and tahini drizzle.',
        price: 60.0,
        image: 'https://images.unsplash.com/photo-1626700051175-6518c4793f06?w=600&auto=format&fit=crop&q=60',
        category: 'Wraps',
        isAvailable: true,
        rating: 4.6,
        reviewsCount: 23
      },
      {
        id: 'menu-4-3',
        name: 'Salted Caramel Banana Shake',
        description: 'Rich thick milkshake blended with organic local bananas, homemade salted caramel, and vanilla ice cream.',
        price: 35.0,
        image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=600&auto=format&fit=crop&q=60',
        category: 'Beverages',
        isAvailable: true,
        rating: 4.9,
        reviewsCount: 31
      }
    ]
  }
];

export const INITIAL_PROMO_CODES: PromoCode[] = [
  { code: 'MOMO20', discountType: 'fixed', value: 20, minOrderValue: 80, isActive: true },
  { code: 'BAROTSEFEST', discountType: 'percentage', value: 15, minOrderValue: 100, isActive: true },
  { code: 'FREEPASS', discountType: 'fixed', value: 15, minOrderValue: 50, isActive: true }
];

export const INITIAL_RIDERS: Rider[] = [
  {
    id: 'rider-1',
    name: 'Chipo Mubita',
    phone: '+260 977 123456',
    isOnline: true,
    status: 'idle',
    earnings: 320.0,
    deliveryCount: 14,
    location: { lat: -15.2754, lng: 23.1254 }
  },
  {
    id: 'rider-2',
    name: 'Mwansa Lubinda',
    phone: '+260 966 987654',
    isOnline: true,
    status: 'idle',
    earnings: 240.0,
    deliveryCount: 9,
    location: { lat: -15.2810, lng: 23.1310 }
  }
];
