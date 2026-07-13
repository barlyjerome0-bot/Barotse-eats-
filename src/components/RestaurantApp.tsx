/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Order, MenuItem } from '../types';
import { 
  Store, ClipboardList, UtensilsCrossed, TrendingUp, DollarSign, 
  Clock, CheckCircle, AlertCircle, Trash2, Edit2, Plus, Power 
} from 'lucide-react';

export const RestaurantApp: React.FC = () => {
  const {
    currentUser,
    restaurants,
    orders,
    commissionRate,
    updateOrderStatus,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem
  } = useApp();

  const [activeTab, setActiveTab] = useState<'orders' | 'menu' | 'earnings'>('orders');
  
  // Menu Item Modal States
  const [showAddForm, setShowAddForm] = useState(false);
  const [newDishName, setNewDishName] = useState('');
  const [newDishPrice, setNewDishPrice] = useState('');
  const [newDishCategory, setNewDishCategory] = useState('Platters');
  const [newDishDesc, setNewDishDesc] = useState('');
  const [newDishImg, setNewDishImg] = useState('https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop&q=60');

  // Verify the restaurant managed by current logged-in profile
  const myRestaurantId = currentUser?.restaurantId || 'rest-1';
  const myRestaurant = restaurants.find(r => r.id === myRestaurantId);

  if (!myRestaurant) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center bg-zinc-50 min-h-screen">
        <Store className="w-12 h-12 text-rose-500 animate-pulse mb-3" />
        <h3 className="font-bold text-zinc-900">No Associated Restaurant Found</h3>
        <p className="text-zinc-500 text-xs mt-1">Please log in to a valid restaurant manager profile.</p>
      </div>
    );
  }

  // Filter orders for this restaurant
  const myOrders = orders.filter(o => o.restaurantId === myRestaurantId);
  const activeOrders = myOrders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled');
  const finishedOrders = myOrders.filter(o => o.status === 'delivered' || o.status === 'cancelled');

  // Calculate earnings analytics
  const completedOrders = myOrders.filter(o => o.status === 'delivered');
  const totalGrossSales = completedOrders.reduce((sum, o) => sum + o.subtotal, 0);
  const netEarnings = totalGrossSales * (1 - commissionRate / 100);
  const totalCommissionDeducted = totalGrossSales * (commissionRate / 100);
  const avgOrderValue = completedOrders.length > 0 ? (totalGrossSales / completedOrders.length) : 0;

  const handleCreateMenuItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDishName || !newDishPrice) {
      alert('Please fill out name and price.');
      return;
    }
    const parsedPrice = parseFloat(newDishPrice);
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      alert('Invalid price amount.');
      return;
    }

    addMenuItem(myRestaurantId, {
      name: newDishName,
      description: newDishDesc || 'No description provided.',
      price: parsedPrice,
      image: newDishImg,
      category: newDishCategory,
      isAvailable: true
    });

    // Reset Form
    setNewDishName('');
    setNewDishPrice('');
    setNewDishCategory('Platters');
    setNewDishDesc('');
    setShowAddForm(false);
  };

  const handleToggleAvailability = (itemId: string, currentVal: boolean) => {
    updateMenuItem(myRestaurantId, itemId, { isAvailable: !currentVal });
  };

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 pb-20">
      
      {/* HEADER NAVBAR */}
      <header className="sticky top-0 z-30 bg-zinc-950 text-white shadow-md border-b border-rose-950 px-4 py-3">
        <div className="max-w-4xl mx-auto w-full flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xl bg-rose-600 p-1.5 rounded-lg">🏬</span>
            <div>
              <h1 className="text-md font-black tracking-tight text-white leading-tight">
                {myRestaurant.name}
              </h1>
              <p className="text-[10px] text-emerald-400 font-mono font-bold">Kitchen Portal • Active</p>
            </div>
          </div>

          <div className="text-xs bg-zinc-900 border border-zinc-800 py-1 px-2.5 rounded-lg text-zinc-300 font-mono">
            Manager: <span className="font-bold text-white">{currentUser?.name || 'Mulonda'}</span>
          </div>
        </div>
      </header>

      {/* BODY PANEL */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-4">
        
        {/* TABS SELECTOR */}
        <div className="flex border-b border-zinc-200 mb-6 font-semibold text-xs text-zinc-500 bg-white p-1 rounded-xl border">
          <button 
            onClick={() => setActiveTab('orders')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg cursor-pointer transition ${
              activeTab === 'orders' ? 'bg-zinc-950 text-white shadow-sm' : 'hover:text-zinc-800'
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            <span>Orders ({activeOrders.length})</span>
          </button>
          <button 
            onClick={() => setActiveTab('menu')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg cursor-pointer transition ${
              activeTab === 'menu' ? 'bg-zinc-950 text-white shadow-sm' : 'hover:text-zinc-800'
            }`}
          >
            <UtensilsCrossed className="w-4 h-4" />
            <span>Menu Dishes ({myRestaurant.menu.length})</span>
          </button>
          <button 
            onClick={() => setActiveTab('earnings')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg cursor-pointer transition ${
              activeTab === 'earnings' ? 'bg-zinc-950 text-white shadow-sm' : 'hover:text-zinc-800'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Earnings Reports</span>
          </button>
        </div>

        {/* ORDERS TAB */}
        {activeTab === 'orders' && (
          <div className="flex flex-col gap-6">
            
            {/* INCOMING ACTIVE ORDERS */}
            <div>
              <h3 className="font-extrabold text-sm text-zinc-900 uppercase tracking-wider mb-3">
                Active Orders ({activeOrders.length})
              </h3>

              <div className="flex flex-col gap-3">
                {activeOrders.length > 0 ? (
                  activeOrders.map((order) => (
                    <div 
                      key={order.id} 
                      className="bg-white border border-zinc-200/80 rounded-2xl p-4 shadow-sm"
                    >
                      {/* Ticket header */}
                      <div className="flex items-center justify-between pb-3 border-b border-zinc-100 text-xs">
                        <div>
                          <span className="font-extrabold text-zinc-800 font-mono text-sm">{order.id}</span>
                          <span className="text-[10px] text-zinc-400 block mt-0.5">{new Date(order.createdAt).toLocaleTimeString()}</span>
                        </div>

                        <span className={`px-2.5 py-0.5 rounded font-mono font-bold text-[10px] uppercase ${
                          order.status === 'pending' ? 'bg-rose-50 text-rose-600 border border-rose-100 animate-pulse' :
                          'bg-amber-50 text-amber-600 border border-amber-100'
                        }`}>
                          {order.status.replace('_', ' ')}
                        </span>
                      </div>

                      {/* Customer info */}
                      <div className="py-3 text-xs border-b border-zinc-50 flex flex-col gap-1">
                        <div className="text-zinc-700 font-bold">
                          To: {order.customerName} ({order.customerPhone})
                        </div>
                        <div className="text-zinc-500 font-mono text-[11px]">
                          Address: {order.customerAddress}
                        </div>
                      </div>

                      {/* Items details */}
                      <div className="py-3">
                        <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide mb-1">Items:</div>
                        <div className="flex flex-col gap-1 text-xs text-zinc-700">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between font-mono">
                              <span>{item.quantity}x {item.name}</span>
                              <span className="font-semibold text-zinc-950">ZMW {(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Footer Totals + Accept Status Controls */}
                      <div className="flex items-center justify-between pt-3 border-t border-zinc-100 text-xs">
                        <div className="font-mono text-zinc-500">
                          Subtotal: <span className="font-bold text-zinc-900">ZMW {order.subtotal.toFixed(2)}</span>
                        </div>

                        {/* Interactive Kitchen Action States */}
                        <div className="flex gap-2">
                          {order.status === 'pending' && (
                            <button
                              onClick={() => updateOrderStatus(order.id, 'accepted')}
                              className="bg-rose-600 hover:bg-rose-700 text-white font-bold py-1.5 px-3 rounded-lg shadow cursor-pointer transition"
                            >
                              Accept Order
                            </button>
                          )}

                          {order.status === 'accepted' && (
                            <button
                              onClick={() => updateOrderStatus(order.id, 'preparing')}
                              className="bg-amber-500 hover:bg-amber-600 text-white font-bold py-1.5 px-3 rounded-lg shadow cursor-pointer transition"
                            >
                              Start Preparing
                            </button>
                          )}

                          {order.status === 'preparing' && (
                            <button
                              onClick={() => updateOrderStatus(order.id, 'ready')}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1.5 px-3 rounded-lg shadow cursor-pointer transition"
                            >
                              Ready for Pickup
                            </button>
                          )}

                          {['ready', 'assigned', 'picked_up'].includes(order.status) && (
                            <div className="text-xs text-zinc-400 font-mono flex items-center gap-1.5 bg-zinc-50 border border-zinc-200 py-1 px-2.5 rounded-lg">
                              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
                              <span>Waiting for Rider pickup</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-10 bg-white border border-zinc-200 rounded-2xl p-6 text-zinc-400 text-xs">
                    <AlertCircle className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
                    <span>No active kitchen tickets in progress right now.</span>
                  </div>
                )}
              </div>
            </div>

            {/* PAST ARCHIVED ORDERS */}
            <div>
              <h3 className="font-extrabold text-sm text-zinc-900 uppercase tracking-wider mb-3">
                Completed History ({finishedOrders.length})
              </h3>
              <div className="flex flex-col gap-2">
                {finishedOrders.length > 0 ? (
                  finishedOrders.map((order) => (
                    <div key={order.id} className="bg-white border border-zinc-100 rounded-xl p-3 flex justify-between items-center text-xs">
                      <div>
                        <span className="font-bold font-mono text-zinc-800">{order.id}</span>
                        <span className="text-[10px] text-zinc-400 font-mono ml-2">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </span>
                        <div className="text-zinc-500 mt-1">
                          {order.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}
                        </div>
                      </div>

                      <div className="text-right font-mono">
                        <span className="font-bold block text-zinc-800">ZMW {order.subtotal.toFixed(2)}</span>
                        <span className={`text-[9px] font-bold uppercase ${order.status === 'delivered' ? 'text-green-600' : 'text-zinc-400'}`}>
                          {order.status}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 bg-white border border-zinc-100 rounded-xl p-4 text-zinc-400 text-xs">
                    No completed order history.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* MENU MANAGEMENT TAB */}
        {activeTab === 'menu' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-extrabold text-sm text-zinc-900 uppercase tracking-wider">
                Manage Kitchen Dishes ({myRestaurant.menu.length})
              </h3>
              
              <button 
                onClick={() => setShowAddForm(!showAddForm)}
                className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs py-1.5 px-3 rounded-lg flex items-center gap-1 cursor-pointer transition shadow"
              >
                <Plus className="w-4 h-4" />
                <span>Add Dish</span>
              </button>
            </div>

            {/* CREATE DISH FORM (COLLAPSIBLE) */}
            {showAddForm && (
              <form onSubmit={handleCreateMenuItem} className="mb-6 bg-white border border-zinc-200 rounded-2xl p-4 shadow-sm text-xs">
                <h4 className="font-black text-zinc-900 mb-3 uppercase tracking-wide">New Dish Details</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mb-4">
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Dish Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Fried Kapenta Platters"
                      value={newDishName}
                      onChange={(e) => setNewDishName(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2.5 focus:outline-none focus:border-rose-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Price (ZMW)</label>
                    <input 
                      type="number" 
                      placeholder="e.g. 55.00"
                      value={newDishPrice}
                      onChange={(e) => setNewDishPrice(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2.5 focus:outline-none focus:border-rose-500 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Category</label>
                    <select 
                      value={newDishCategory}
                      onChange={(e) => setNewDishCategory(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2.5 focus:outline-none focus:border-rose-500"
                    >
                      <option value="Platters">Platters</option>
                      <option value="Pizza">Pizza</option>
                      <option value="Burgers">Burgers</option>
                      <option value="Sides">Sides</option>
                      <option value="Beverages">Beverages</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Image URL</label>
                    <input 
                      type="text" 
                      value={newDishImg}
                      onChange={(e) => setNewDishImg(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2.5 focus:outline-none focus:border-rose-500"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Description</label>
                    <textarea 
                      placeholder="Ingredients, preparation styles..."
                      value={newDishDesc}
                      onChange={(e) => setNewDishDesc(e.target.value)}
                      rows={2}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2.5 focus:outline-none focus:border-rose-500"
                    />
                  </div>
                </div>

                <div className="flex gap-2 justify-end">
                  <button 
                    type="submit"
                    className="bg-rose-600 hover:bg-rose-700 text-white font-bold py-2 px-4 rounded-xl cursor-pointer"
                  >
                    Publish to Menu
                  </button>
                  <button 
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="border border-zinc-200 text-zinc-500 font-semibold py-2 px-4 rounded-xl cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* MENU ITEMS GRID */}
            <div className="flex flex-col gap-3">
              {myRestaurant.menu.map((item) => (
                <div key={item.id} className="bg-white border border-zinc-100 rounded-2xl p-3.5 flex items-center justify-between gap-4 text-xs">
                  <div className="flex items-center gap-3 min-w-0">
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="w-12 h-12 rounded-xl object-cover shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <div className="min-w-0">
                      <h4 className="font-extrabold text-zinc-900 truncate leading-snug">{item.name}</h4>
                      <p className="text-[10px] text-zinc-400 font-mono mt-0.5">ZMW {item.price.toFixed(2)} • {item.category}</p>
                    </div>
                  </div>

                  {/* Actions Toggle Availability and Delete */}
                  <div className="flex items-center gap-4 shrink-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-mono text-zinc-400">Available:</span>
                      <button 
                        onClick={() => handleToggleAvailability(item.id, item.isAvailable)}
                        className={`w-10 h-6 rounded-full p-0.5 transition-colors cursor-pointer relative ${
                          item.isAvailable ? 'bg-emerald-500' : 'bg-zinc-200'
                        }`}
                      >
                        <div className={`w-5 h-5 bg-white rounded-full shadow-sm transform transition-transform ${
                          item.isAvailable ? 'translate-x-4' : 'translate-x-0'
                        }`} />
                      </button>
                    </div>

                    <button 
                      onClick={() => deleteMenuItem(myRestaurantId, item.id)}
                      className="p-1.5 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SALES & REVENUE REPORTS */}
        {activeTab === 'earnings' && (
          <div className="flex flex-col gap-6">
            
            {/* STATS COUNTERS GRID */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white border border-zinc-100 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-zinc-400 font-mono uppercase font-bold tracking-wider">Gross Sales</span>
                  <DollarSign className="w-4 h-4 text-zinc-400" />
                </div>
                <div className="mt-2">
                  <span className="text-xl font-black font-mono text-zinc-900">ZMW {totalGrossSales.toFixed(2)}</span>
                  <p className="text-[10px] text-zinc-400 mt-0.5">Combined customer subtotals</p>
                </div>
              </div>

              <div className="bg-white border border-rose-100 rounded-2xl p-4 flex flex-col justify-between shadow-sm border-l-4 border-l-rose-500">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-rose-600 font-mono uppercase font-bold tracking-wider">Net Payout</span>
                  <TrendingUp className="w-4 h-4 text-rose-500" />
                </div>
                <div className="mt-2">
                  <span className="text-xl font-black font-mono text-rose-600">ZMW {netEarnings.toFixed(2)}</span>
                  <p className="text-[10px] text-zinc-400 mt-0.5">Deducted {commissionRate}% platform fee</p>
                </div>
              </div>

              <div className="bg-white border border-zinc-100 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-zinc-400 font-mono uppercase font-bold tracking-wider">Orders Filled</span>
                  <CheckCircle className="w-4 h-4 text-emerald-500" />
                </div>
                <div className="mt-2">
                  <span className="text-xl font-black font-mono text-zinc-900">{completedOrders.length} orders</span>
                  <p className="text-[10px] text-zinc-400 mt-0.5">Average checkout: ZMW {avgOrderValue.toFixed(2)}</p>
                </div>
              </div>
            </div>

            {/* BILLING BREAKDOWN STATEMENT */}
            <div className="bg-zinc-900 text-zinc-200 rounded-2xl p-5 border border-zinc-800 text-xs font-mono">
              <h4 className="font-extrabold text-white uppercase tracking-wider mb-3.5 border-b border-zinc-800 pb-2">
                Settlement Statement • Sandbox Mode
              </h4>
              <div className="flex flex-col gap-2">
                <div className="flex justify-between">
                  <span>Gross Sales volume:</span>
                  <span className="text-white">ZMW {totalGrossSales.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-zinc-400 border-b border-zinc-800 pb-2">
                  <span>Commission Fee ({commissionRate}%):</span>
                  <span className="text-rose-500">- ZMW {totalCommissionDeducted.toFixed(2)}</span>
                </div>
                <div className="flex justify-between pt-1 text-sm font-bold text-white">
                  <span>Transfer Payout Balance:</span>
                  <span className="text-emerald-400">ZMW {netEarnings.toFixed(2)}</span>
                </div>
              </div>
              <p className="text-[9px] text-zinc-500 mt-4 leading-normal">
                Settlements are computed instantly from client-side simulated transactions. In production environments, payouts are transferred directly to verified MTN MoMo or corporate bank accounts.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
