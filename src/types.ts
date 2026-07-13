/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'restaurant' | 'rider' | 'admin';
  restaurantId?: string; // If role is restaurant
  riderId?: string; // If role is rider
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number; // in Zambian Kwacha (ZMW)
  image: string;
  category: string;
  isAvailable: boolean;
  rating?: number;
  reviewsCount?: number;
}

export interface Restaurant {
  id: string;
  name: string;
  cuisine: string;
  rating: number;
  reviewsCount: number;
  deliveryTime: string; // e.g., "20-30 mins"
  deliveryFee: number; // in ZMW
  image: string;
  logo: string;
  featured: boolean;
  menu: MenuItem[];
}

export interface CartItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  restaurantId: string;
  restaurantName: string;
}

export type OrderStatus =
  | 'pending'      // Placed by customer
  | 'accepted'     // Accepted by restaurant
  | 'preparing'    // Food is being made
  | 'ready'        // Ready for rider pickup
  | 'assigned'     // Accepted by rider
  | 'picked_up'    // Rider picked up from restaurant
  | 'delivered'    // Delivered to customer
  | 'cancelled';

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  restaurantId: string;
  restaurantName: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  status: OrderStatus;
  paymentMethod: 'cod' | 'mtn_momo' | 'airtel_money' | 'zamtel_money' | 'card';
  paymentPhone?: string; // for Mobile Money
  paymentStatus: 'pending' | 'paid' | 'failed';
  promoCodeUsed?: string;
  createdAt: string;
  riderId?: string;
  riderName?: string;
  riderPhone?: string;
  riderLocation?: { lat: number; lng: number };
  rating?: number;
  comment?: string;
}

export interface Rider {
  id: string;
  name: string;
  phone: string;
  isOnline: boolean;
  status: 'idle' | 'delivering';
  currentOrderId?: string;
  earnings: number;
  deliveryCount: number;
  location: { lat: number; lng: number };
}

export interface PromoCode {
  code: string;
  discountType: 'percentage' | 'fixed';
  value: number; // percentage (e.g. 15) or ZMW (e.g. 20)
  minOrderValue: number;
  isActive: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'order' | 'delivery' | 'promo' | 'system';
}

export interface SalesStat {
  date: string;
  ordersCount: number;
  revenue: number;
}
