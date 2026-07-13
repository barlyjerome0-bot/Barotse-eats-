/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Restaurant, MenuItem, CartItem, Order } from '../types';
import { LiveMap } from './LiveMap';
import { 
  Search, ShoppingBag, Heart, Star, MapPin, 
  CreditCard, ChevronRight, Plus, Minus, Trash2, 
  CheckCircle2, Clock, StarHalf, Phone, Sparkles, User, LogIn, LogOut
} from 'lucide-react';

export const CustomerApp: React.FC = () => {
  const {
    currentUser,
    restaurants,
    orders,
    cart,
    promos,
    deliveryFeeRate,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    placeOrder,
    addOrderReview,
    loginUser,
    logoutUser,
    registerUser
  } = useApp();

  // Navigation states
  const [activeTab, setActiveTab] = useState<'browse' | 'orders' | 'cart' | 'auth'>('browse');
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);
  
  // Checkout & Promo states
  const [checkoutAddress, setCheckoutAddress] = useState('Plot 45, Lusaka Road, Mongu');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'mtn_momo' | 'airtel_money' | 'zamtel_money' | 'card'>('mtn_momo');
  const [paymentPhone, setPaymentPhone] = useState('+260 971 554433');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromoCode, setAppliedPromoCode] = useState('');
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'details' | 'success'>('cart');
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);
  const [promoMessage, setPromoMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Review state
  const [reviewingOrderId, setReviewingOrderId] = useState<string | null>(null);
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState('');

  // Register state
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');

  const handleToggleFavorite = (restId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites(prev => 
      prev.includes(restId) ? prev.filter(id => id !== restId) : [...prev, restId]
    );
  };

  const handleAddToCart = (item: MenuItem, rest: Restaurant) => {
    const res = addToCart(item, rest);
    if (!res.success) {
      alert(res.message);
    }
  };

  // Calculations
  const cartSubtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const cartTotal = Math.max(0, cartSubtotal + (cart.length > 0 ? deliveryFeeRate : 0) - promoDiscount);

  const handleApplyPromo = () => {
    const promo = promos.find(p => p.code.toUpperCase() === promoInput.trim().toUpperCase() && p.isActive);
    if (!promo) {
      setPromoMessage({ type: 'error', text: 'Invalid or inactive promo code.' });
      return;
    }
    if (cartSubtotal < promo.minOrderValue) {
      setPromoMessage({ type: 'error', text: `Minimum order of ZMW ${promo.minOrderValue} required.` });
      return;
    }
    const discount = promo.discountType === 'percentage'
      ? parseFloat(((cartSubtotal * promo.value) / 100).toFixed(2))
      : promo.value;
    
    setPromoDiscount(discount);
    setAppliedPromoCode(promo.code);
    setPromoMessage({ type: 'success', text: `Promo applied! Saved ZMW ${discount.toFixed(2)}` });
  };

  const handlePlaceOrder = () => {
    if (!currentUser) {
      setActiveTab('auth');
      return;
    }
    const res = placeOrder(checkoutAddress, paymentMethod, paymentMethod !== 'cod' ? paymentPhone : undefined, appliedPromoCode || undefined);
    if (res.success && res.orderId) {
      setPlacedOrderId(res.orderId);
      setCheckoutStep('success');
      setPromoDiscount(0);
      setAppliedPromoCode('');
      setPromoInput('');
      setPromoMessage(null);
    } else {
      alert(res.message);
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewingOrderId) return;
    addOrderReview(reviewingOrderId, ratingInput, commentInput);
    setReviewingOrderId(null);
    setCommentInput('');
    setRatingInput(5);
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isRegisterMode) {
      if (!regName || !regEmail || !regPhone) {
        alert('Please fill out all fields');
        return;
      }
      registerUser(regName, regEmail, regPhone, 'customer');
    } else {
      if (!regEmail) {
        alert('Please enter your email');
        return;
      }
      loginUser(regEmail, 'customer');
    }
    setActiveTab('browse');
  };

  // Filtered lists
  const filteredRestaurants = restaurants.filter(rest => {
    const matchesSearch = rest.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          rest.cuisine.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFav = !showOnlyFavorites || favorites.includes(rest.id);
    return matchesSearch && matchesFav;
  });

  const categories = ['All', 'Traditional', 'Seafood', 'Pizza', 'Burgers', 'Snacks', 'Beverages'];

  const customerOrders = orders.filter(o => o.customerId === currentUser?.id);
  const activeOrder = orders.find(o => o.customerId === currentUser?.id && o.status !== 'delivered' && o.status !== 'cancelled');

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 pb-20">
      
      {/* HEADER NAVBAR */}
      <header className="sticky top-0 z-30 bg-zinc-950 text-white shadow-md border-b border-rose-950 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-rose-600 p-2 rounded-xl text-lg font-bold">🐟</div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-white flex items-center gap-1.5">
              Barotse Eats
            </h1>
            <p className="text-[10px] text-rose-200/80 font-medium">Fresh Food, Fast Delivery</p>
          </div>
        </div>

        {/* User Details / Tab Trigger */}
        <div className="flex items-center gap-3">
          {currentUser ? (
            <button 
              onClick={() => setActiveTab('auth')} 
              className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 hover:border-rose-600/40 transition px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
            >
              <User className="w-3.5 h-3.5 text-rose-500" />
              <span className="max-w-[80px] truncate">{currentUser.name}</span>
            </button>
          ) : (
            <button 
              onClick={() => setActiveTab('auth')}
              className="bg-rose-600 hover:bg-rose-700 font-bold text-xs py-1.5 px-3 rounded-lg flex items-center gap-1 cursor-pointer transition"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}

          <button 
            onClick={() => setActiveTab('cart')}
            className="relative bg-zinc-900 border border-zinc-800 p-2 rounded-xl cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 text-white" />
            {cart.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-rose-600 text-white font-extrabold text-[9px] w-4 h-4 flex items-center justify-center rounded-full border-2 border-zinc-950">
                {cart.reduce((sum, item) => sum + item.quantity, 0)}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* BODY VIEW */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-4">
        
        {/* BANNER FOR ACTIVE DELIVERY TRACKING */}
        {activeOrder && activeTab !== 'orders' && (
          <div 
            onClick={() => {
              setSelectedRestaurant(null);
              setActiveTab('orders');
            }}
            className="mb-4 bg-emerald-600 hover:bg-emerald-700 text-white p-3 rounded-2xl cursor-pointer shadow-md transition flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <span className="bg-white/20 p-2 rounded-lg text-lg animate-bounce">🛵</span>
              <div>
                <h4 className="text-xs font-bold font-mono tracking-wide uppercase">Active Order: {activeOrder.id}</h4>
                <p className="text-[11px] opacity-95">
                  Meal status: <span className="font-extrabold capitalize text-zinc-100">{activeOrder.status.replace('_', ' ')}</span>. Tap to track on map!
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-emerald-100" />
          </div>
        )}

        {/* BROWSE VIEW */}
        {activeTab === 'browse' && !selectedRestaurant && (
          <div>
            {/* Search and Filter */}
            <div className="mb-5 flex flex-col gap-3">
              <div className="relative">
                <Search className="absolute left-3.5 top-3 w-4 h-4 text-zinc-400" />
                <input 
                  type="text" 
                  placeholder="Search local dishes, restaurants..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white border border-zinc-200 rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:border-rose-500 shadow-sm transition"
                />
              </div>

              {/* Category Sliders */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1.5 no-scrollbar">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                      selectedCategory === cat 
                        ? 'bg-rose-600 border-rose-600 text-white' 
                        : 'bg-white border-zinc-200 text-zinc-600 hover:border-zinc-300'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Favorites filter toggle */}
              <div className="flex items-center justify-between text-xs text-zinc-500 mt-1">
                <span>Displaying {filteredRestaurants.length} local kitchens</span>
                <button 
                  onClick={() => setShowOnlyFavorites(!showOnlyFavorites)}
                  className={`flex items-center gap-1 font-bold ${showOnlyFavorites ? 'text-rose-600' : 'text-zinc-500'} cursor-pointer hover:underline`}
                >
                  <Heart className={`w-3.5 h-3.5 ${showOnlyFavorites ? 'fill-rose-600' : ''}`} />
                  Favorites ({favorites.length})
                </button>
              </div>
            </div>

            {/* RESTAURANTS GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredRestaurants.map((rest) => (
                <div 
                  key={rest.id}
                  onClick={() => setSelectedRestaurant(rest)}
                  className="bg-white border border-zinc-100 rounded-2xl overflow-hidden hover:shadow-md transition cursor-pointer flex flex-col group"
                >
                  <div className="relative h-40 bg-zinc-100">
                    <img 
                      src={rest.image} 
                      alt={rest.name}
                      className="w-full h-full object-cover group-hover:scale-102 transition duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-3 left-3 bg-white px-2.5 py-1 rounded-full text-[10px] font-bold shadow flex items-center gap-1 text-zinc-800">
                      <span>{rest.logo}</span>
                      <span className="font-semibold">{rest.cuisine.split(',')[0]}</span>
                    </div>

                    <button 
                      onClick={(e) => handleToggleFavorite(rest.id, e)}
                      className="absolute top-3 right-3 bg-white/90 hover:bg-white p-2 rounded-full shadow transition cursor-pointer"
                    >
                      <Heart className={`w-4 h-4 transition ${favorites.includes(rest.id) ? 'fill-rose-600 text-rose-600' : 'text-zinc-500'}`} />
                    </button>
                    
                    {rest.featured && (
                      <div className="absolute bottom-3 left-3 bg-rose-600 text-white px-2 py-0.5 rounded text-[9px] font-extrabold tracking-wide uppercase shadow">
                        Featured
                      </div>
                    )}
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-extrabold text-zinc-900 group-hover:text-rose-600 transition truncate text-sm">
                          {rest.name}
                        </h3>
                        <div className="flex items-center gap-1 text-amber-500 font-extrabold text-xs">
                          <Star className="w-3.5 h-3.5 fill-amber-500" />
                          <span>{rest.rating}</span>
                        </div>
                      </div>
                      <p className="text-[11px] text-zinc-500 mb-3 truncate">{rest.cuisine}</p>
                    </div>

                    <div className="flex items-center justify-between border-t border-zinc-100 pt-3 text-[11px] text-zinc-500 font-mono">
                      <div className="flex items-center gap-1 text-zinc-700">
                        <Clock className="w-3.5 h-3.5 text-zinc-400" />
                        <span>{rest.deliveryTime}</span>
                      </div>
                      <div>
                        Delivery: <span className="font-bold text-zinc-800">ZMW {rest.deliveryFee.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {filteredRestaurants.length === 0 && (
                <div className="col-span-full py-12 text-center bg-white border border-zinc-200 rounded-2xl p-6">
                  <p className="text-zinc-400 text-sm mb-2">No matching kitchens or dishes found.</p>
                  <button 
                    onClick={() => { setSearchQuery(''); setSelectedCategory('All'); setShowOnlyFavorites(false); }}
                    className="text-rose-600 font-bold text-xs hover:underline cursor-pointer"
                  >
                    Reset all filters
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* RESTAURANT DETAILED MENU VIEW */}
        {activeTab === 'browse' && selectedRestaurant && (
          <div>
            {/* Back button */}
            <button 
              onClick={() => setSelectedRestaurant(null)}
              className="mb-4 bg-white border border-zinc-200 text-zinc-600 py-1.5 px-3.5 rounded-xl text-xs font-semibold hover:border-zinc-300 transition cursor-pointer flex items-center gap-1"
            >
              ← Back to restaurants
            </button>

            {/* Restaurant Detail Card */}
            <div className="bg-zinc-950 text-white rounded-2xl overflow-hidden shadow-md mb-6 border border-rose-950">
              <div className="relative h-44 bg-zinc-900">
                <img 
                  src={selectedRestaurant.image} 
                  alt={selectedRestaurant.name} 
                  className="w-full h-full object-cover opacity-60"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 to-transparent"></div>
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                  <div>
                    <span className="text-sm bg-rose-600/95 px-2.5 py-0.5 rounded-md font-bold mb-1.5 inline-block">
                      {selectedRestaurant.logo} Traditional
                    </span>
                    <h2 className="text-xl font-black text-white leading-tight">{selectedRestaurant.name}</h2>
                    <p className="text-xs text-zinc-300 font-medium mt-1">{selectedRestaurant.cuisine}</p>
                  </div>
                  
                  <div className="bg-zinc-900/90 border border-zinc-800 px-3 py-1.5 rounded-xl text-right">
                    <div className="flex items-center gap-1 text-amber-400 font-bold text-sm justify-end">
                      <Star className="w-3.5 h-3.5 fill-amber-400" />
                      <span>{selectedRestaurant.rating}</span>
                    </div>
                    <span className="text-[10px] text-zinc-400 font-mono">({selectedRestaurant.reviewsCount} reviews)</span>
                  </div>
                </div>
              </div>

              {/* Mini detail strip */}
              <div className="grid grid-cols-3 divide-x divide-zinc-800 border-t border-zinc-800 py-3 text-center text-xs font-mono">
                <div>
                  <span className="text-zinc-500 block text-[9px] uppercase">Est. Speed</span>
                  <span className="font-bold text-zinc-200">{selectedRestaurant.deliveryTime}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-[9px] uppercase">Delivery Rate</span>
                  <span className="font-bold text-zinc-200">ZMW {selectedRestaurant.deliveryFee.toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-[9px] uppercase">Region</span>
                  <span className="font-bold text-zinc-200 text-rose-500">Mongu Central</span>
                </div>
              </div>
            </div>

            {/* Menu Items Title */}
            <h3 className="font-extrabold text-zinc-900 text-sm uppercase tracking-wider mb-4">
              Explore Menu Dishes
            </h3>

            {/* Dishes list */}
            <div className="grid grid-cols-1 gap-3">
              {selectedRestaurant.menu.map((dish) => (
                <div 
                  key={dish.id}
                  className="bg-white border border-zinc-100 rounded-2xl p-3.5 hover:border-zinc-200 transition flex flex-col sm:flex-row gap-4"
                >
                  <div className="w-full sm:w-28 h-24 bg-zinc-100 rounded-xl overflow-hidden shrink-0">
                    <img 
                      src={dish.image} 
                      alt={dish.name} 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h4 className="font-bold text-sm text-zinc-900 leading-tight">
                          {dish.name}
                        </h4>
                        <span className="font-mono font-bold text-sm text-rose-600 whitespace-nowrap">
                          ZMW {dish.price.toFixed(2)}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-500 line-clamp-2 pr-4">{dish.description}</p>
                    </div>

                    <div className="flex items-center justify-between border-t border-zinc-50 pt-3 mt-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[9px] bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded font-mono uppercase">
                          {dish.category}
                        </span>
                        {dish.isAvailable ? (
                          <span className="text-[9px] text-emerald-600 font-bold uppercase">● Available</span>
                        ) : (
                          <span className="text-[9px] text-zinc-400 font-bold uppercase">Out of stock</span>
                        )}
                      </div>

                      <button
                        onClick={() => handleAddToCart(dish, selectedRestaurant)}
                        disabled={!dish.isAvailable}
                        className={`font-bold text-xs py-1.5 px-3 rounded-lg cursor-pointer transition flex items-center gap-1 ${
                          dish.isAvailable 
                            ? 'bg-rose-600 hover:bg-rose-700 text-white' 
                            : 'bg-zinc-200 text-zinc-400 cursor-not-allowed'
                        }`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add To Cart</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SHOPPING CART & CHECKOUT TRAY */}
        {activeTab === 'cart' && (
          <div>
            <h2 className="text-lg font-black text-zinc-900 uppercase tracking-tight mb-5 flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-rose-600" />
              My Cart {cart.length > 0 && `(${cart.reduce((sum, item) => sum + item.quantity, 0)} items)`}
            </h2>

            {checkoutStep === 'cart' && (
              <>
                {cart.length > 0 ? (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Cart Items List */}
                    <div className="lg:col-span-2 flex flex-col gap-3">
                      <div className="bg-rose-50 border border-rose-100 p-3 rounded-xl text-[11px] text-rose-700 font-medium">
                        Ordering from: <span className="font-bold">{cart[0].restaurantName}</span>
                      </div>

                      {cart.map((item) => (
                        <div key={item.menuItemId} className="bg-white border border-zinc-100 rounded-xl p-3 flex gap-3 items-center">
                          <img 
                            src={item.image} 
                            alt={item.name} 
                            className="w-12 h-12 rounded-lg object-cover shrink-0"
                            referrerPolicy="no-referrer"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-xs text-zinc-900 truncate leading-snug">{item.name}</h4>
                            <span className="text-[11px] text-zinc-500 font-mono">ZMW {item.price.toFixed(2)} each</span>
                          </div>

                          {/* Quantities */}
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => updateCartQuantity(item.menuItemId, item.quantity - 1)}
                              className="p-1 border border-zinc-200 hover:border-zinc-300 bg-zinc-50 rounded-md cursor-pointer"
                            >
                              <Minus className="w-3 h-3 text-zinc-600" />
                            </button>
                            <span className="text-xs font-bold font-mono text-zinc-800 w-4 text-center">{item.quantity}</span>
                            <button 
                              onClick={() => updateCartQuantity(item.menuItemId, item.quantity + 1)}
                              className="p-1 border border-zinc-200 hover:border-zinc-300 bg-zinc-50 rounded-md cursor-pointer"
                            >
                              <Plus className="w-3 h-3 text-zinc-600" />
                            </button>
                          </div>

                          <button 
                            onClick={() => removeFromCart(item.menuItemId)}
                            className="p-1 text-zinc-400 hover:text-rose-600 transition cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}

                      <button 
                        onClick={clearCart}
                        className="text-left text-zinc-400 hover:text-rose-600 text-xs font-semibold flex items-center gap-1.5 mt-2 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Clear entire cart</span>
                      </button>
                    </div>

                    {/* Order summary calculations */}
                    <div className="bg-white border border-zinc-100 rounded-2xl p-4 shadow-sm self-start">
                      <h3 className="font-bold text-xs text-zinc-800 uppercase tracking-wider mb-3 pb-2 border-b border-zinc-100">
                        Order Calculations
                      </h3>

                      <div className="flex flex-col gap-2.5 text-xs font-mono mb-4 text-zinc-600">
                        <div className="flex justify-between">
                          <span>Subtotal:</span>
                          <span className="font-bold text-zinc-800">ZMW {cartSubtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Delivery Fee:</span>
                          <span className="font-bold text-zinc-800">ZMW {deliveryFeeRate.toFixed(2)}</span>
                        </div>
                        {promoDiscount > 0 && (
                          <div className="flex justify-between text-rose-600">
                            <span>Discount:</span>
                            <span>- ZMW {promoDiscount.toFixed(2)}</span>
                          </div>
                        )}
                        <div className="flex justify-between border-t border-dashed border-zinc-200 pt-3 text-sm font-bold">
                          <span className="text-zinc-900 font-sans">Total Price:</span>
                          <span className="text-rose-600">ZMW {cartTotal.toFixed(2)}</span>
                        </div>
                      </div>

                      {/* Promo Codes */}
                      <div className="mb-4">
                        <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Apply Promo Code</label>
                        <div className="flex gap-2">
                          <input 
                            type="text" 
                            placeholder="e.g. MOMO20" 
                            value={promoInput}
                            onChange={(e) => setPromoInput(e.target.value)}
                            className="flex-1 bg-zinc-50 border border-zinc-200 text-xs font-mono uppercase rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-rose-500"
                          />
                          <button 
                            onClick={handleApplyPromo}
                            className="bg-zinc-900 hover:bg-black font-bold text-xs text-white px-3 py-1.5 rounded-lg cursor-pointer transition"
                          >
                            Apply
                          </button>
                        </div>
                        {promoMessage && (
                          <p className={`text-[10px] mt-1 font-semibold ${promoMessage.type === 'success' ? 'text-green-600' : 'text-rose-600'}`}>
                            {promoMessage.text}
                          </p>
                        )}
                        {/* Quick code help */}
                        <div className="mt-2 text-[9px] text-zinc-400">
                          Try: <span className="font-bold font-mono text-zinc-600">MOMO20</span> (Save ZMW 20) or <span className="font-bold font-mono text-zinc-600">BAROTSEFEST</span> (15% Off)
                        </div>
                      </div>

                      <button 
                        onClick={() => setCheckoutStep('details')}
                        className="w-full bg-rose-600 hover:bg-rose-700 font-bold text-xs text-white py-2.5 px-4 rounded-xl shadow cursor-pointer transition text-center uppercase"
                      >
                        Proceed to Checkout
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 bg-white border border-zinc-200 rounded-2xl p-6">
                    <p className="text-zinc-400 text-sm mb-4">Your cart is feeling incredibly empty.</p>
                    <button 
                      onClick={() => setActiveTab('browse')}
                      className="bg-rose-600 hover:bg-rose-700 font-bold text-xs text-white py-2 px-5 rounded-xl cursor-pointer shadow transition"
                    >
                      Browse Kitchens
                    </button>
                  </div>
                )}
              </>
            )}

            {checkoutStep === 'details' && (
              <div className="max-w-md mx-auto bg-white border border-zinc-100 rounded-2xl p-5 shadow-sm">
                <button 
                  onClick={() => setCheckoutStep('cart')}
                  className="mb-4 text-xs font-bold text-zinc-500 hover:text-zinc-800 transition cursor-pointer"
                >
                  ← Back to cart calculations
                </button>

                <h3 className="font-bold text-sm text-zinc-900 uppercase tracking-wide mb-4 pb-1.5 border-b border-zinc-100">
                  Delivery Details & Payment
                </h3>

                <div className="flex flex-col gap-4">
                  {/* Address */}
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">
                      Delivery Street Address
                    </label>
                    <textarea 
                      value={checkoutAddress}
                      onChange={(e) => setCheckoutAddress(e.target.value)}
                      rows={2}
                      className="w-full bg-zinc-50 border border-zinc-200 text-xs rounded-lg p-2.5 focus:outline-none focus:border-rose-500"
                    />
                  </div>

                  {/* Payment Method Selector */}
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1.5">
                      Select Payment Method
                    </label>
                    
                    <div className="flex flex-col gap-2">
                      <label className="border border-zinc-100 bg-zinc-50 p-2.5 rounded-lg flex items-center justify-between cursor-pointer hover:border-rose-500/30 transition">
                        <div className="flex items-center gap-2 text-xs">
                          <input 
                            type="radio" 
                            name="payment" 
                            checked={paymentMethod === 'mtn_momo'} 
                            onChange={() => setPaymentMethod('mtn_momo')}
                            className="accent-rose-600"
                          />
                          <span className="font-bold">MTN Mobile Money 📱</span>
                        </div>
                        <span className="text-[10px] font-mono text-zinc-400">MoMo Pay</span>
                      </label>

                      <label className="border border-zinc-100 bg-zinc-50 p-2.5 rounded-lg flex items-center justify-between cursor-pointer hover:border-rose-500/30 transition">
                        <div className="flex items-center gap-2 text-xs">
                          <input 
                            type="radio" 
                            name="payment" 
                            checked={paymentMethod === 'airtel_money'} 
                            onChange={() => setPaymentMethod('airtel_money')}
                            className="accent-rose-600"
                          />
                          <span className="font-bold">Airtel Money 📱</span>
                        </div>
                        <span className="text-[10px] font-mono text-zinc-400">Airtel Pay</span>
                      </label>

                      <label className="border border-zinc-100 bg-zinc-50 p-2.5 rounded-lg flex items-center justify-between cursor-pointer hover:border-rose-500/30 transition">
                        <div className="flex items-center gap-2 text-xs">
                          <input 
                            type="radio" 
                            name="payment" 
                            checked={paymentMethod === 'zamtel_money'} 
                            onChange={() => setPaymentMethod('zamtel_money')}
                            className="accent-rose-600"
                          />
                          <span className="font-bold">Zamtel Money 📱</span>
                        </div>
                        <span className="text-[10px] font-mono text-zinc-400">Zamtel Pay</span>
                      </label>

                      <label className="border border-zinc-100 bg-zinc-50 p-2.5 rounded-lg flex items-center justify-between cursor-pointer hover:border-rose-500/30 transition">
                        <div className="flex items-center gap-2 text-xs">
                          <input 
                            type="radio" 
                            name="payment" 
                            checked={paymentMethod === 'cod'} 
                            onChange={() => setPaymentMethod('cod')}
                            className="accent-rose-600"
                          />
                          <span className="font-bold">Cash On Delivery (COD) 💵</span>
                        </div>
                        <span className="text-[10px] font-mono text-zinc-400">Pay on arrival</span>
                      </label>
                    </div>
                  </div>

                  {/* Payment Mobile Number (Only if mobile money is selected) */}
                  {paymentMethod !== 'cod' && (
                    <div>
                      <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">
                        Mobile Money Registered Phone Number
                      </label>
                      <input 
                        type="text" 
                        value={paymentPhone}
                        onChange={(e) => setPaymentPhone(e.target.value)}
                        placeholder="e.g. +260 971 554433"
                        className="w-full bg-zinc-50 border border-zinc-200 text-xs font-mono rounded-lg p-2.5 focus:outline-none focus:border-rose-500"
                      />
                      <p className="text-[9px] text-zinc-400 mt-1">A secure simulated push notification request will be sent to confirm payment.</p>
                    </div>
                  )}

                  {/* Payment Protection Guard */}
                  <div className="bg-zinc-50 border border-zinc-200 p-2.5 rounded-xl flex items-center gap-2 text-[10px] text-zinc-500">
                    <CheckCircle2 className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>Your order payment is processed with secure mock sandbox authorization layers.</span>
                  </div>

                  {/* Checkout Action Button */}
                  <button 
                    onClick={handlePlaceOrder}
                    className="w-full bg-rose-600 hover:bg-rose-700 font-bold text-xs text-white py-2.5 px-4 rounded-xl shadow cursor-pointer transition text-center uppercase mt-2"
                  >
                    Place Order (ZMW {cartTotal.toFixed(2)})
                  </button>
                </div>
              </div>
            )}

            {checkoutStep === 'success' && placedOrderId && (
              <div className="max-w-md mx-auto bg-white border border-zinc-100 rounded-2xl p-6 text-center shadow-sm">
                <span className="text-4xl block mb-2">🎉</span>
                <h3 className="font-black text-zinc-900 text-lg uppercase leading-tight">Order Placed!</h3>
                <p className="text-zinc-500 text-xs mt-1 mb-4">
                  Your order <span className="font-bold text-rose-600 font-mono">{placedOrderId}</span> has been dispatched to the kitchen.
                </p>

                <div className="bg-zinc-50 border border-zinc-200 p-4 rounded-2xl text-left text-xs mb-6 font-mono">
                  <div className="mb-1 text-zinc-500">Receipt Details:</div>
                  <div className="flex justify-between text-zinc-800">
                    <span>Final Amount:</span>
                    <span className="font-bold">ZMW {cartTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-zinc-800 mt-0.5">
                    <span>Payment:</span>
                    <span className="font-bold uppercase text-emerald-600">{paymentMethod.replace('_', ' ')}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <button 
                    onClick={() => {
                      setCheckoutStep('cart');
                      setActiveTab('orders');
                    }}
                    className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs py-2.5 px-4 rounded-xl cursor-pointer shadow transition"
                  >
                    Track Delivery Live
                  </button>
                  <button 
                    onClick={() => {
                      setCheckoutStep('cart');
                      setActiveTab('browse');
                    }}
                    className="w-full border border-zinc-200 text-zinc-600 font-bold text-xs py-2.5 px-4 rounded-xl cursor-pointer transition"
                  >
                    Continue Browsing
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ORDERS HISTORY & LIVE TRACKING */}
        {activeTab === 'orders' && (
          <div>
            <h2 className="text-lg font-black text-zinc-900 uppercase tracking-tight mb-5">
              My Orders & Live Tracking
            </h2>

            {/* LIVE GPS TRACKING IF ACTIVE ORDER EXISTS */}
            {activeOrder && (
              <div className="mb-8">
                <h3 className="font-extrabold text-sm text-zinc-900 mb-3 flex items-center gap-1.5">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                  </span>
                  Live Order Tracker ({activeOrder.id})
                </h3>

                <LiveMap activeOrder={activeOrder} />

                {/* Status Milestones progress tracker */}
                <div className="mt-4 bg-white border border-zinc-100 p-4 rounded-2xl">
                  <div className="flex items-center justify-between text-xs mb-3">
                    <span className="font-bold text-zinc-700">Delivery Stages:</span>
                    <span className="bg-rose-50 text-rose-600 border border-rose-100 px-2.5 py-0.5 rounded font-bold uppercase tracking-wide text-[10px]">
                      {activeOrder.status.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="grid grid-cols-4 gap-2 relative">
                    {/* Progress Connecting Line */}
                    <div className="absolute top-4 left-[12.5%] right-[12.5%] h-0.5 bg-zinc-200 -z-10"></div>
                    
                    {/* Stage 1 */}
                    <div className="text-center">
                      <div className={`w-8 h-8 rounded-full mx-auto flex items-center justify-center font-bold text-xs shadow-sm z-10 relative ${
                        ['pending', 'accepted', 'preparing', 'ready', 'assigned', 'picked_up', 'delivered'].includes(activeOrder.status)
                          ? 'bg-rose-600 text-white' : 'bg-zinc-100 text-zinc-400'
                      }`}>
                        1
                      </div>
                      <span className="text-[10px] text-zinc-500 block mt-1.5 font-medium leading-tight">Placed</span>
                    </div>

                    {/* Stage 2 */}
                    <div className="text-center">
                      <div className={`w-8 h-8 rounded-full mx-auto flex items-center justify-center font-bold text-xs shadow-sm z-10 relative ${
                        ['preparing', 'ready', 'assigned', 'picked_up', 'delivered'].includes(activeOrder.status)
                          ? 'bg-rose-600 text-white' : 'bg-zinc-100 text-zinc-400'
                      }`}>
                        2
                      </div>
                      <span className="text-[10px] text-zinc-500 block mt-1.5 font-medium leading-tight">Kitchen</span>
                    </div>

                    {/* Stage 3 */}
                    <div className="text-center">
                      <div className={`w-8 h-8 rounded-full mx-auto flex items-center justify-center font-bold text-xs shadow-sm z-10 relative ${
                        ['assigned', 'picked_up', 'delivered'].includes(activeOrder.status)
                          ? 'bg-rose-600 text-white' : 'bg-zinc-100 text-zinc-400'
                      }`}>
                        3
                      </div>
                      <span className="text-[10px] text-zinc-500 block mt-1.5 font-medium leading-tight">Dispatched</span>
                    </div>

                    {/* Stage 4 */}
                    <div className="text-center">
                      <div className={`w-8 h-8 rounded-full mx-auto flex items-center justify-center font-bold text-xs shadow-sm z-10 relative ${
                        ['delivered'].includes(activeOrder.status)
                          ? 'bg-rose-600 text-white' : 'bg-zinc-100 text-zinc-400'
                      }`}>
                        4
                      </div>
                      <span className="text-[10px] text-zinc-500 block mt-1.5 font-medium leading-tight">Arrived</span>
                    </div>
                  </div>

                  {/* Assigned Rider Info */}
                  {activeOrder.riderName && (
                    <div className="mt-4 border-t border-zinc-100 pt-3 flex items-center justify-between text-xs font-mono">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">🛵</span>
                        <div>
                          <div className="font-bold text-zinc-800">{activeOrder.riderName}</div>
                          <div className="text-[10px] text-zinc-400">Barotse Eats Verified Rider</div>
                        </div>
                      </div>
                      <a href={`tel:${activeOrder.riderPhone}`} className="bg-zinc-900 text-white px-2.5 py-1 rounded-lg flex items-center gap-1 font-bold font-sans">
                        <Phone className="w-3 h-3" />
                        <span>Call</span>
                      </a>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* OLD ORDER LIST & REVIEWS TRIGGER */}
            <div className="flex flex-col gap-3">
              {customerOrders.length > 0 ? (
                customerOrders.map((order) => (
                  <div key={order.id} className="bg-white border border-zinc-100 rounded-2xl p-4 shadow-sm">
                    <div className="flex items-center justify-between pb-3 border-b border-zinc-100 text-xs">
                      <div>
                        <span className="font-bold text-zinc-800 font-mono">{order.id}</span>
                        <span className="text-zinc-400 block mt-0.5">{new Date(order.createdAt).toLocaleDateString()}</span>
                      </div>

                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                        order.status === 'delivered' ? 'bg-green-50 text-green-600' :
                        order.status === 'cancelled' ? 'bg-rose-50 text-rose-600' :
                        'bg-rose-50 text-rose-600'
                      }`}>
                        {order.status.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="py-3 flex flex-col gap-1.5 text-xs text-zinc-600">
                      <span className="font-bold text-zinc-800">{order.restaurantName}</span>
                      <div className="text-[11px] text-zinc-500 font-mono">
                        {order.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-zinc-100 text-xs font-mono">
                      <div>
                        Total Paid: <span className="font-bold text-zinc-800">ZMW {order.total.toFixed(2)}</span>
                      </div>

                      {order.status === 'delivered' && !order.rating && (
                        <button 
                          onClick={() => setReviewingOrderId(order.id)}
                          className="bg-zinc-900 hover:bg-black font-semibold font-sans text-[10px] text-white py-1 px-2.5 rounded-lg cursor-pointer"
                        >
                          ⭐ Rate Meal
                        </button>
                      )}

                      {order.rating && (
                        <div className="flex items-center gap-1 text-amber-500 font-bold text-[11px]">
                          <span>Rated:</span>
                          <Star className="w-3.5 h-3.5 fill-amber-500" />
                          <span>{order.rating}/5</span>
                        </div>
                      )}
                    </div>

                    {/* Collapsible Review modal/form overlay */}
                    {reviewingOrderId === order.id && (
                      <form onSubmit={handleReviewSubmit} className="mt-4 border-t border-dashed border-zinc-200 pt-4">
                        <h4 className="font-bold text-xs text-zinc-800 mb-2">Rate your order from {order.restaurantName}</h4>
                        <div className="flex flex-col gap-3">
                          <div>
                            <label className="block text-[10px] text-zinc-400 mb-1">Stars (1 to 5):</label>
                            <div className="flex items-center gap-1.5">
                              {[1, 2, 3, 4, 5].map(star => (
                                <button 
                                  key={star}
                                  type="button"
                                  onClick={() => setRatingInput(star)}
                                  className={`p-1 transition ${ratingInput >= star ? 'text-amber-500' : 'text-zinc-300'}`}
                                >
                                  <Star className="w-6 h-6 fill-current" />
                                </button>
                              ))}
                            </div>
                          </div>

                          <div>
                            <label className="block text-[10px] text-zinc-400 mb-1">Your feedback / review comments:</label>
                            <textarea 
                              placeholder="Describe the meal quality, delivery time, etc..."
                              value={commentInput}
                              onChange={(e) => setCommentInput(e.target.value)}
                              rows={2}
                              className="w-full bg-zinc-50 border border-zinc-200 text-xs rounded-lg p-2 focus:outline-none focus:border-rose-500"
                            />
                          </div>

                          <div className="flex gap-2">
                            <button 
                              type="submit"
                              className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs py-1.5 px-3 rounded-lg"
                            >
                              Submit Review
                            </button>
                            <button 
                              type="button"
                              onClick={() => setReviewingOrderId(null)}
                              className="border border-zinc-200 text-zinc-500 font-semibold text-xs py-1.5 px-3 rounded-lg"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      </form>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-12 bg-white border border-zinc-200 rounded-2xl p-6">
                  <p className="text-zinc-400 text-sm">No orders made in this profile session.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* PROFILE / AUTH / REGISTRATION */}
        {activeTab === 'auth' && (
          <div className="max-w-md mx-auto bg-white border border-zinc-100 rounded-2xl p-6 shadow-sm">
            {currentUser ? (
              <div className="text-center">
                <div className="w-14 h-14 bg-rose-50 border border-rose-200 rounded-full flex items-center justify-center mx-auto mb-3">
                  <User className="w-7 h-7 text-rose-600" />
                </div>
                <h3 className="font-extrabold text-zinc-900 text-sm">{currentUser.name}</h3>
                <p className="text-zinc-500 text-xs font-mono mt-0.5">{currentUser.email}</p>
                <p className="text-zinc-400 text-xs font-mono mt-0.5">{currentUser.phone}</p>

                <div className="mt-5 pt-4 border-t border-zinc-100 flex flex-col gap-2">
                  <div className="bg-zinc-50 p-2.5 rounded-xl text-[11px] text-zinc-500 text-left font-mono">
                    <span className="font-bold text-zinc-700">Account Tier:</span> Barotse Member<br />
                    <span className="font-bold text-zinc-700">Active Role:</span> Customer Simulation<br />
                    <span className="font-bold text-zinc-700">Storage Sync:</span> Local Storage Offline Active
                  </div>
                  
                  <button 
                    onClick={() => {
                      logoutUser();
                      setIsRegisterMode(false);
                    }}
                    className="w-full bg-zinc-900 hover:bg-black font-bold text-xs text-white py-2 rounded-xl mt-3 cursor-pointer transition flex items-center justify-center gap-1.5"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleAuthSubmit}>
                <h3 className="font-black text-zinc-900 text-base uppercase tracking-tight mb-4 text-center">
                  {isRegisterMode ? 'Register to Barotse Eats' : 'Customer Account Login'}
                </h3>

                <div className="flex flex-col gap-3.5 text-xs">
                  {isRegisterMode && (
                    <div>
                      <label className="block text-[10px] text-zinc-400 mb-1">Full Name</label>
                      <input 
                        type="text" 
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="Mubita Siisii"
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2.5 focus:outline-none focus:border-rose-500 font-medium"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-[10px] text-zinc-400 mb-1">Email Address</label>
                    <input 
                      type="email" 
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="mubita@barotseeats.com"
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2.5 focus:outline-none focus:border-rose-500 font-medium"
                    />
                  </div>

                  {isRegisterMode && (
                    <div>
                      <label className="block text-[10px] text-zinc-400 mb-1">Phone Number</label>
                      <input 
                        type="text" 
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        placeholder="+260 971 554433"
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2.5 focus:outline-none focus:border-rose-500 font-medium"
                      />
                    </div>
                  )}

                  <button 
                    type="submit"
                    className="bg-rose-600 hover:bg-rose-700 text-white font-bold py-2.5 px-4 rounded-xl shadow cursor-pointer transition text-center uppercase"
                  >
                    {isRegisterMode ? 'Create Account' : 'Log In / Proceed'}
                  </button>

                  <div className="text-center mt-3 text-[11px] text-zinc-500">
                    {isRegisterMode ? (
                      <p>
                        Already have an account?{' '}
                        <button type="button" onClick={() => setIsRegisterMode(false)} className="text-rose-600 font-bold hover:underline">
                          Log in here
                        </button>
                      </p>
                    ) : (
                      <p>
                        Don't have an account?{' '}
                        <button type="button" onClick={() => setIsRegisterMode(true)} className="text-rose-600 font-bold hover:underline">
                          Register here
                        </button>
                      </p>
                    )}
                  </div>
                </div>
              </form>
            )}
          </div>
        )}
      </main>

      {/* MOBILE BAR NAVIGATION TABS */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-zinc-200 shadow-md py-2 px-4 flex justify-around text-center text-[10px] font-bold text-zinc-400">
        <button 
          onClick={() => { setSelectedRestaurant(null); setActiveTab('browse'); }}
          className={`flex flex-col items-center gap-1 cursor-pointer transition ${activeTab === 'browse' ? 'text-rose-600' : 'hover:text-zinc-600'}`}
        >
          <span className="text-lg">🍱</span>
          <span>Browse</span>
        </button>
        <button 
          onClick={() => setActiveTab('cart')}
          className={`flex flex-col items-center gap-1 cursor-pointer transition relative ${activeTab === 'cart' ? 'text-rose-600' : 'hover:text-zinc-600'}`}
        >
          <span className="text-lg">🛒</span>
          <span>Cart</span>
          {cart.length > 0 && (
            <span className="absolute top-0 right-1 bg-rose-600 text-white font-extrabold text-[9px] w-4 h-4 flex items-center justify-center rounded-full border border-white">
              {cart.reduce((sum, item) => sum + item.quantity, 0)}
            </span>
          )}
        </button>
        <button 
          onClick={() => setActiveTab('orders')}
          className={`flex flex-col items-center gap-1 cursor-pointer transition ${activeTab === 'orders' ? 'text-rose-600' : 'hover:text-zinc-600'}`}
        >
          <span className="text-lg">📜</span>
          <span>My Orders</span>
        </button>
        <button 
          onClick={() => setActiveTab('auth')}
          className={`flex flex-col items-center gap-1 cursor-pointer transition ${activeTab === 'auth' ? 'text-rose-600' : 'hover:text-zinc-600'}`}
        >
          <span className="text-lg">👤</span>
          <span>Profile</span>
        </button>
      </nav>
    </div>
  );
};
