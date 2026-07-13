/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  User, Restaurant, Order, CartItem, OrderStatus, 
  Rider, PromoCode, AppNotification, SalesStat, MenuItem 
} from '../types';
import { INITIAL_RESTAURANTS, INITIAL_PROMO_CODES, INITIAL_RIDERS } from '../data/mockData';

interface AppContextType {
  currentUser: User | null;
  currentRole: 'customer' | 'restaurant' | 'rider' | 'admin';
  restaurants: Restaurant[];
  orders: Order[];
  cart: CartItem[];
  riders: Rider[];
  promos: PromoCode[];
  notifications: AppNotification[];
  deliveryFeeRate: number; // base fee in ZMW
  commissionRate: number; // admin commission percentage (e.g. 10%)
  
  // Auth actions
  setCurrentUser: (user: User | null) => void;
  setCurrentRole: (role: 'customer' | 'restaurant' | 'rider' | 'admin') => void;
  loginUser: (email: string, role: 'customer' | 'restaurant' | 'rider' | 'admin') => boolean;
  registerUser: (name: string, email: string, phone: string, role: 'customer' | 'restaurant' | 'rider' | 'admin', targetId?: string) => void;
  logoutUser: () => void;

  // Cart actions
  addToCart: (item: MenuItem, restaurant: Restaurant) => { success: boolean; message: string };
  removeFromCart: (itemId: string) => void;
  updateCartQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  applyPromoCode: (code: string, subtotal: number) => { success: boolean; discount: number; message: string };

  // Order actions
  placeOrder: (
    address: string, 
    paymentMethod: 'cod' | 'mtn_momo' | 'airtel_money' | 'zamtel_money' | 'card', 
    paymentPhone?: string, 
    appliedPromo?: string
  ) => { success: boolean; orderId?: string; message: string };
  updateOrderStatus: (orderId: string, status: OrderStatus, riderId?: string) => void;
  addOrderReview: (orderId: string, rating: number, comment: string) => void;

  // Restaurant Menu actions
  addMenuItem: (restaurantId: string, item: Omit<MenuItem, 'id'>) => void;
  updateMenuItem: (restaurantId: string, itemId: string, item: Partial<MenuItem>) => void;
  deleteMenuItem: (restaurantId: string, itemId: string) => void;

  // Admin settings
  setDeliveryFeeRate: (fee: number) => void;
  setCommissionRate: (rate: number) => void;
  addPromoCode: (promo: PromoCode) => void;
  togglePromoCode: (code: string) => void;

  // Rider actions
  toggleRiderOnline: (riderId: string) => void;
  assignRiderToOrder: (orderId: string, riderId: string) => void;

  // Notification actions
  addNotification: (title: string, message: string, type: AppNotification['type']) => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // --- LocalStorage Hydration ---
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('be_currentUser');
    if (saved) return JSON.parse(saved);
    // Default logged-in customer for preview convenience
    return {
      id: 'cust-1',
      name: 'Mubita Siisii',
      email: 'mubita@barotseeats.com',
      phone: '+260 971 554433',
      role: 'customer'
    };
  });

  const [currentRole, setCurrentRoleState] = useState<'customer' | 'restaurant' | 'rider' | 'admin'>(() => {
    const saved = localStorage.getItem('be_currentRole');
    return (saved as any) || 'customer';
  });

  const [restaurants, setRestaurants] = useState<Restaurant[]>(() => {
    const saved = localStorage.getItem('be_restaurants');
    return saved ? JSON.parse(saved) : INITIAL_RESTAURANTS;
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('be_orders');
    return saved ? JSON.parse(saved) : [];
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('be_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [riders, setRiders] = useState<Rider[]>(() => {
    const saved = localStorage.getItem('be_riders');
    return saved ? JSON.parse(saved) : INITIAL_RIDERS;
  });

  const [promos, setPromos] = useState<PromoCode[]>(() => {
    const saved = localStorage.getItem('be_promos');
    return saved ? JSON.parse(saved) : INITIAL_PROMO_CODES;
  });

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const saved = localStorage.getItem('be_notifications');
    return saved ? JSON.parse(saved) : [
      {
        id: 'notif-1',
        title: 'Welcome to Barotse Eats! 🐟',
        message: 'Fresh Food, Fast Delivery. Swapping roles is made easy with the Simulator Panel at the bottom!',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        read: false,
        type: 'system'
      }
    ];
  });

  const [deliveryFeeRate, setDeliveryFeeRateState] = useState<number>(() => {
    const saved = localStorage.getItem('be_deliveryFeeRate');
    return saved ? parseFloat(saved) : 12;
  });

  const [commissionRate, setCommissionRateState] = useState<number>(() => {
    const saved = localStorage.getItem('be_commissionRate');
    return saved ? parseFloat(saved) : 10;
  });

  // Keep state in sync with LocalStorage
  useEffect(() => {
    localStorage.setItem('be_currentUser', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('be_currentRole', currentRole);
  }, [currentRole]);

  useEffect(() => {
    localStorage.setItem('be_restaurants', JSON.stringify(restaurants));
  }, [restaurants]);

  useEffect(() => {
    localStorage.setItem('be_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('be_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('be_riders', JSON.stringify(riders));
  }, [riders]);

  useEffect(() => {
    localStorage.setItem('be_promos', JSON.stringify(promos));
  }, [promos]);

  useEffect(() => {
    localStorage.setItem('be_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('be_deliveryFeeRate', deliveryFeeRate.toString());
  }, [deliveryFeeRate]);

  useEffect(() => {
    localStorage.setItem('be_commissionRate', commissionRate.toString());
  }, [commissionRate]);

  // Handle switching active state role for simulation
  const setCurrentRole = (role: 'customer' | 'restaurant' | 'rider' | 'admin') => {
    setCurrentRoleState(role);
    // Auto-login appropriate mock user profile if context matches
    if (role === 'customer' && (!currentUser || currentUser.role !== 'customer')) {
      setCurrentUser({
        id: 'cust-1',
        name: 'Mubita Siisii',
        email: 'mubita@barotseeats.com',
        phone: '+260 971 554433',
        role: 'customer'
      });
    } else if (role === 'restaurant' && (!currentUser || currentUser.role !== 'restaurant')) {
      setCurrentUser({
        id: 'rest-user-1',
        name: 'Manager Mulonda',
        email: 'manager@zambezibream.com',
        phone: '+260 977 123000',
        role: 'restaurant',
        restaurantId: 'rest-1' // Managing Zambezi Bream & Grill by default
      });
    } else if (role === 'rider' && (!currentUser || currentUser.role !== 'rider')) {
      setCurrentUser({
        id: 'rider-user-1',
        name: 'Chipo Mubita',
        email: 'chipo@rider.barotseeats.com',
        phone: '+260 977 123456',
        role: 'rider',
        riderId: 'rider-1'
      });
    } else if (role === 'admin' && (!currentUser || currentUser.role !== 'admin')) {
      setCurrentUser({
        id: 'admin-1',
        name: 'Admin Nyambe',
        email: 'nyambe@barotseeats.com',
        phone: '+260 966 550011',
        role: 'admin'
      });
    }
  };

  // --- Auth logic ---
  const loginUser = (email: string, role: 'customer' | 'restaurant' | 'rider' | 'admin'): boolean => {
    let user: User | null = null;
    if (role === 'customer') {
      user = { id: 'cust-temp', name: email.split('@')[0], email, phone: '+260 970 000000', role };
    } else if (role === 'restaurant') {
      user = { id: 'rest-user-1', name: 'Manager Mulonda', email, phone: '+260 977 123000', role, restaurantId: 'rest-1' };
    } else if (role === 'rider') {
      user = { id: 'rider-user-1', name: 'Chipo Mubita', email, phone: '+260 977 123456', role, riderId: 'rider-1' };
    } else {
      user = { id: 'admin-1', name: 'Nyambe', email, phone: '+260 966 550011', role };
    }
    setCurrentUser(user);
    setCurrentRoleState(role);
    addNotification('Logged in successfully', `Welcome back, ${user.name}!`, 'system');
    return true;
  };

  const registerUser = (
    name: string, 
    email: string, 
    phone: string, 
    role: 'customer' | 'restaurant' | 'rider' | 'admin',
    targetId?: string
  ) => {
    const newUser: User = {
      id: `user-${Date.now()}`,
      name,
      email,
      phone,
      role,
      restaurantId: role === 'restaurant' ? (targetId || 'rest-1') : undefined,
      riderId: role === 'rider' ? (targetId || 'rider-1') : undefined,
    };
    setCurrentUser(newUser);
    setCurrentRoleState(role);
    addNotification('Welcome aboard! 🎉', `Thank you for signing up to Barotse Eats, ${name}!`, 'system');
  };

  const logoutUser = () => {
    setCurrentUser(null);
    addNotification('Logged out', 'You have successfully signed out.', 'system');
  };

  // --- Cart logic ---
  const addToCart = (item: MenuItem, restaurant: Restaurant) => {
    // Check if adding from another restaurant
    if (cart.length > 0 && cart[0].restaurantId !== restaurant.id) {
      return { 
        success: false, 
        message: `Your cart contains items from "${cart[0].restaurantName}". Clear cart first to order from "${restaurant.name}".` 
      };
    }

    const existing = cart.find(i => i.menuItemId === item.id);
    if (existing) {
      setCart(cart.map(i => i.menuItemId === item.id ? { ...i, quantity: i.quantity + 1 } : i));
    } else {
      setCart([...cart, {
        menuItemId: item.id,
        name: item.name,
        price: item.price,
        quantity: 1,
        image: item.image,
        restaurantId: restaurant.id,
        restaurantName: restaurant.name
      }]);
    }
    return { success: true, message: `${item.name} added to cart.` };
  };

  const removeFromCart = (itemId: string) => {
    setCart(cart.filter(i => i.menuItemId !== itemId));
  };

  const updateCartQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
    } else {
      setCart(cart.map(i => i.menuItemId === itemId ? { ...i, quantity } : i));
    }
  };

  const clearCart = () => {
    setCart([]);
  };

  const applyPromoCode = (code: string, subtotal: number) => {
    const promo = promos.find(p => p.code.toUpperCase() === code.toUpperCase() && p.isActive);
    if (!promo) {
      return { success: false, discount: 0, message: 'Invalid or inactive promo code.' };
    }
    if (subtotal < promo.minOrderValue) {
      return { success: false, discount: 0, message: `Minimum order value for this promo is ZMW ${promo.minOrderValue.toFixed(2)}.` };
    }

    const discount = promo.discountType === 'percentage' 
      ? parseFloat(((subtotal * promo.value) / 100).toFixed(2))
      : promo.value;

    return { success: true, discount, message: `Promo applied! Discount: ZMW ${discount.toFixed(2)}` };
  };

  // --- Order logic ---
  const placeOrder = (
    address: string, 
    paymentMethod: 'cod' | 'mtn_momo' | 'airtel_money' | 'zamtel_money' | 'card', 
    paymentPhone?: string, 
    appliedPromo?: string
  ) => {
    if (cart.length === 0) {
      return { success: false, message: 'Your cart is empty!' };
    }

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const deliveryFee = deliveryFeeRate;
    
    let discount = 0;
    if (appliedPromo) {
      const res = applyPromoCode(appliedPromo, subtotal);
      if (res.success) discount = res.discount;
    }

    const total = subtotal + deliveryFee - discount;
    const orderId = `order-${Math.floor(1000 + Math.random() * 9000)}`;

    const newOrder: Order = {
      id: orderId,
      customerId: currentUser?.id || 'cust-anonymous',
      customerName: currentUser?.name || 'Guest User',
      customerPhone: currentUser?.phone || '+260 970 000000',
      customerAddress: address,
      restaurantId: cart[0].restaurantId,
      restaurantName: cart[0].restaurantName,
      items: [...cart],
      subtotal,
      deliveryFee,
      discount,
      total,
      status: 'pending',
      paymentMethod,
      paymentPhone,
      paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid', // Auto pay mobile money for simulation comfort
      promoCodeUsed: appliedPromo,
      createdAt: new Date().toISOString()
    };

    setOrders([newOrder, ...orders]);
    setCart([]); // Clear cart
    
    // Notify all roles
    addNotification(
      'New Order Placed! 🍔', 
      `Order ${orderId} has been placed with ${newOrder.restaurantName}. Total: ZMW ${total.toFixed(2)}`,
      'order'
    );

    return { success: true, orderId, message: 'Order placed successfully! Track it live.' };
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus, riderId?: string) => {
    setOrders(prevOrders => {
      return prevOrders.map(order => {
        if (order.id !== orderId) return order;

        let updatedOrder = { ...order, status };

        // Handle specific status updates
        if (status === 'accepted') {
          addNotification(
            'Order Accepted 👨‍🍳', 
            `Order ${orderId} has been accepted by ${order.restaurantName} and is in preparation.`,
            'order'
          );
        } else if (status === 'preparing') {
          addNotification(
            'Preparing Meal 🍳',
            `The kitchen is preparing your meals for Order ${orderId}.`,
            'order'
          );
        } else if (status === 'ready') {
          addNotification(
            'Ready for Pickup! 📦',
            `Order ${orderId} is packed and ready for pickup at ${order.restaurantName}.`,
            'order'
          );
        } else if (status === 'assigned' && riderId) {
          const matchedRider = riders.find(r => r.id === riderId);
          updatedOrder.riderId = riderId;
          updatedOrder.riderName = matchedRider?.name || 'Delivery Rider';
          updatedOrder.riderPhone = matchedRider?.phone || '+260 977 123456';
          updatedOrder.riderLocation = matchedRider?.location;
          
          addNotification(
            'Rider Assigned 🛵',
            `Rider ${updatedOrder.riderName} is heading to pick up Order ${orderId}.`,
            'delivery'
          );

          // Update rider state to busy
          setRiders(prevRiders => prevRiders.map(r => r.id === riderId ? { ...r, status: 'delivering', currentOrderId: orderId } : r));
        } else if (status === 'picked_up') {
          addNotification(
            'Order Picked Up! 🛵',
            `Your rider has picked up Order ${orderId} and is on the way to you!`,
            'delivery'
          );
        } else if (status === 'delivered') {
          updatedOrder.paymentStatus = 'paid'; // Cash delivered is paid
          addNotification(
            'Delivered! 🎉',
            `Order ${orderId} has been delivered safely. Enjoy your fresh meal!`,
            'delivery'
          );

          // Free up rider, add earnings
          if (order.riderId) {
            const deliveryReward = 20.0 + order.deliveryFee; // Simulated delivery reward
            setRiders(prevRiders => prevRiders.map(r => {
              if (r.id === order.riderId) {
                return {
                  ...r,
                  status: 'idle',
                  currentOrderId: undefined,
                  earnings: r.earnings + deliveryReward,
                  deliveryCount: r.deliveryCount + 1
                };
              }
              return r;
            }));
          }
        } else if (status === 'cancelled') {
          addNotification(
            'Order Cancelled ❌',
            `Order ${orderId} has been cancelled.`,
            'order'
          );
          if (order.riderId) {
            setRiders(prevRiders => prevRiders.map(r => r.id === order.riderId ? { ...r, status: 'idle', currentOrderId: undefined } : r));
          }
        }

        return updatedOrder;
      });
    });
  };

  const addOrderReview = (orderId: string, rating: number, comment: string) => {
    setOrders(prevOrders => prevOrders.map(order => {
      if (order.id !== orderId) return order;
      
      // Update restaurant stats
      setRestaurants(prevRest => prevRest.map(rest => {
        if (rest.id !== order.restaurantId) return rest;
        const newReviewsCount = rest.reviewsCount + 1;
        const newRating = parseFloat(((rest.rating * rest.reviewsCount + rating) / newReviewsCount).toFixed(1));
        return {
          ...rest,
          rating: newRating,
          reviewsCount: newReviewsCount
        };
      }));

      addNotification('Thank you! ⭐️', `Your review for ${order.restaurantName} was submitted successfully!`, 'system');
      return { ...order, rating, comment };
    }));
  };

  // --- Restaurant Menu actions ---
  const addMenuItem = (restaurantId: string, item: Omit<MenuItem, 'id'>) => {
    const newItem: MenuItem = {
      ...item,
      id: `menu-item-${Date.now()}`,
      rating: 5.0,
      reviewsCount: 0
    };

    setRestaurants(prevRest => prevRest.map(rest => {
      if (rest.id !== restaurantId) return rest;
      return { ...rest, menu: [...rest.menu, newItem] };
    }));

    addNotification('Menu Updated 📝', `Added "${item.name}" to your restaurant menu.`, 'system');
  };

  const updateMenuItem = (restaurantId: string, itemId: string, item: Partial<MenuItem>) => {
    setRestaurants(prevRest => prevRest.map(rest => {
      if (rest.id !== restaurantId) return rest;
      return {
        ...rest,
        menu: rest.menu.map(m => m.id === itemId ? { ...m, ...item } : m)
      };
    }));
  };

  const deleteMenuItem = (restaurantId: string, itemId: string) => {
    setRestaurants(prevRest => prevRest.map(rest => {
      if (rest.id !== restaurantId) return rest;
      const targetItem = rest.menu.find(m => m.id === itemId);
      addNotification('Menu Item Deleted 🗑️', `Removed "${targetItem?.name}" from your menu.`, 'system');
      return {
        ...rest,
        menu: rest.menu.filter(m => m.id !== itemId)
      };
    }));
  };

  // --- Admin settings ---
  const setDeliveryFeeRate = (fee: number) => {
    setDeliveryFeeRateState(fee);
    addNotification('Settings Updated ⚙️', `System delivery fee set to ZMW ${fee.toFixed(2)}`, 'system');
  };

  const setCommissionRate = (rate: number) => {
    setCommissionRateState(rate);
    addNotification('Settings Updated ⚙️', `Admin commission rate set to ${rate}%`, 'system');
  };

  const addPromoCode = (promo: PromoCode) => {
    setPromos([promo, ...promos]);
    addNotification('Promo Created 🎟️', `New coupon code "${promo.code}" is now active!`, 'promo');
  };

  const togglePromoCode = (code: string) => {
    setPromos(prev => prev.map(p => p.code === code ? { ...p, isActive: !p.isActive } : p));
  };

  // --- Rider actions ---
  const toggleRiderOnline = (riderId: string) => {
    setRiders(prev => prev.map(r => r.id === riderId ? { ...r, isOnline: !r.isOnline } : r));
  };

  const assignRiderToOrder = (orderId: string, riderId: string) => {
    updateOrderStatus(orderId, 'assigned', riderId);
  };

  // --- Notification actions ---
  const addNotification = (title: string, message: string, type: AppNotification['type']) => {
    const newNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      title,
      message,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false,
      type
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const markNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      currentRole,
      restaurants,
      orders,
      cart,
      riders,
      promos,
      notifications,
      deliveryFeeRate,
      commissionRate,
      
      setCurrentUser,
      setCurrentRole,
      loginUser,
      registerUser,
      logoutUser,

      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      applyPromoCode,

      placeOrder,
      updateOrderStatus,
      addOrderReview,

      addMenuItem,
      updateMenuItem,
      deleteMenuItem,

      setDeliveryFeeRate,
      setCommissionRate,
      addPromoCode,
      togglePromoCode,

      toggleRiderOnline,
      assignRiderToOrder,

      addNotification,
      markNotificationRead,
      clearNotifications
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
