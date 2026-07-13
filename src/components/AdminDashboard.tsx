/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PromoCode, Order } from '../types';
import { 
  BarChart3, Settings2, Ticket, Users, Layers, Shield, 
  Percent, DollarSign, Activity, ToggleLeft, ToggleRight, Plus, 
  Trash2, AlertCircle, ShoppingBag, Truck, Store, Star 
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const {
    restaurants,
    orders,
    riders,
    promos,
    deliveryFeeRate,
    commissionRate,
    setDeliveryFeeRate,
    setCommissionRate,
    addPromoCode,
    togglePromoCode,
    updateOrderStatus
  } = useApp();

  const [activeTab, setActiveTab] = useState<'analytics' | 'orders' | 'promos' | 'fees' | 'users'>('analytics');

  // New Promo state
  const [newCode, setNewCode] = useState('');
  const [newPromoType, setNewPromoType] = useState<'percentage' | 'fixed'>('fixed');
  const [newPromoVal, setNewPromoVal] = useState('');
  const [newPromoMin, setNewPromoMin] = useState('');

  // System statistics
  const totalOrdersCount = orders.length;
  const completedOrders = orders.filter(o => o.status === 'delivered');
  const grossSalesVolume = orders.reduce((sum, o) => sum + o.total, 0);
  const completedGrossSales = completedOrders.reduce((sum, o) => sum + o.subtotal, 0);
  const systemCommissionCollected = completedGrossSales * (commissionRate / 100);
  
  const handleCreatePromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode || !newPromoVal) {
      alert('Please fill out code and discount value');
      return;
    }
    const val = parseFloat(newPromoVal);
    const min = parseFloat(newPromoMin) || 0;

    if (isNaN(val) || val <= 0) {
      alert('Invalid discount value');
      return;
    }

    addPromoCode({
      code: newCode.toUpperCase().trim(),
      discountType: newPromoType,
      value: val,
      minOrderValue: min,
      isActive: true
    });

    // Reset Form
    setNewCode('');
    setNewPromoVal('');
    setNewPromoMin('');
  };

  return (
    <div className="min-h-screen flex bg-zinc-50 text-zinc-900 font-sans overflow-hidden">
      
      {/* SIDEBAR NAVIGATION (Desktop/Tablet) */}
      <aside className="w-64 bg-zinc-900 flex flex-col shrink-0 hidden md:flex border-r border-zinc-800">
        <div className="p-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-rose-600 rounded-xl flex items-center justify-center font-bold text-white text-xl">B</div>
            <div>
              <h1 className="text-white font-bold leading-none text-sm">Barotse Eats</h1>
              <p className="text-rose-500 text-[10px] uppercase tracking-widest font-semibold mt-0.5">Control Tower</p>
            </div>
          </div>
        </div>
        
        <nav className="mt-4 flex-1 space-y-1">
          <div className="px-4 py-2">
            <p className="text-zinc-500 text-[10px] uppercase font-bold px-2 mb-2">Main Console</p>
            <div className="space-y-1">
              <button 
                onClick={() => setActiveTab('analytics')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg font-medium text-xs transition text-left cursor-pointer ${
                  activeTab === 'analytics' 
                    ? 'bg-rose-600/10 text-rose-500 border-l-2 border-rose-600 font-bold' 
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                <span>HQ Analytics</span>
              </button>
              <button 
                onClick={() => setActiveTab('orders')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg font-medium text-xs transition text-left cursor-pointer ${
                  activeTab === 'orders' 
                    ? 'bg-rose-600/10 text-rose-500 border-l-2 border-rose-600 font-bold' 
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>Master Logs ({orders.length})</span>
              </button>
              <button 
                onClick={() => setActiveTab('promos')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg font-medium text-xs transition text-left cursor-pointer ${
                  activeTab === 'promos' 
                    ? 'bg-rose-600/10 text-rose-500 border-l-2 border-rose-600 font-bold' 
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                }`}
              >
                <Ticket className="w-4 h-4" />
                <span>Coupons ({promos.length})</span>
              </button>
              <button 
                onClick={() => setActiveTab('users')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg font-medium text-xs transition text-left cursor-pointer ${
                  activeTab === 'users' 
                    ? 'bg-rose-600/10 text-rose-500 border-l-2 border-rose-600 font-bold' 
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Assets Desk</span>
              </button>
            </div>
          </div>
          
          <div className="px-4 py-6">
            <p className="text-zinc-500 text-[10px] uppercase font-bold px-2 mb-2">Financials</p>
            <div className="space-y-1">
              <button 
                onClick={() => setActiveTab('fees')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg font-medium text-xs transition text-left cursor-pointer ${
                  activeTab === 'fees' 
                    ? 'bg-rose-600/10 text-rose-500 border-l-2 border-rose-600 font-bold' 
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                }`}
              >
                <Settings2 className="w-4 h-4" />
                <span>Configurations</span>
              </button>
            </div>
          </div>
        </nav>

        <div className="p-4 border-t border-zinc-800 bg-zinc-950 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center font-bold text-white text-xs">🛡️</div>
            <div>
              <p className="text-xs text-white font-medium">HQ Administrator</p>
              <p className="text-[10px] text-zinc-500">hq@barotseeats.com</p>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTAINER */}
      <div className="flex-1 flex flex-col overflow-y-auto pb-16">
        
        {/* HEADER NAVBAR (With System status pill) */}
        <header className="h-16 bg-white border-b border-zinc-200 flex items-center justify-between px-6 shrink-0 sticky top-0 z-10 shadow-xs">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 md:hidden">
              <span className="text-lg bg-zinc-100 p-1 rounded-lg">🛡️</span>
              <h1 className="text-sm font-extrabold tracking-tight text-zinc-950">HQ Control</h1>
            </div>
            <h2 className="text-md font-bold hidden md:block">System Live Dashboard</h2>
            <span className="px-2 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded text-[9px] font-bold uppercase tracking-wide flex items-center gap-1">
              <Activity className="w-3 h-3 text-emerald-500 animate-pulse shrink-0" />
              <span>System Online</span>
            </span>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-xs text-zinc-500 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
              <span>HQ Secure</span>
            </div>
          </div>
        </header>

        {/* MOBILE TABS SELECTOR (Sticky just below header, only visible on mobile) */}
        <div className="md:hidden border-b border-zinc-200 bg-white p-2 shrink-0 overflow-x-auto no-scrollbar flex gap-1.5">
          <button 
            onClick={() => setActiveTab('analytics')}
            className={`whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
              activeTab === 'analytics' ? 'bg-zinc-950 text-white shadow-sm' : 'text-zinc-600 bg-zinc-100 hover:bg-zinc-200'
            }`}
          >
            Analytics
          </button>
          <button 
            onClick={() => setActiveTab('orders')}
            className={`whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
              activeTab === 'orders' ? 'bg-zinc-950 text-white shadow-sm' : 'text-zinc-600 bg-zinc-100 hover:bg-zinc-200'
            }`}
          >
            Logs ({orders.length})
          </button>
          <button 
            onClick={() => setActiveTab('promos')}
            className={`whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition relative ${
              activeTab === 'promos' ? 'bg-zinc-950 text-white shadow-sm' : 'text-zinc-600 bg-zinc-100 hover:bg-zinc-200'
            }`}
          >
            Coupons ({promos.length})
          </button>
          <button 
            onClick={() => setActiveTab('fees')}
            className={`whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
              activeTab === 'fees' ? 'bg-zinc-950 text-white shadow-sm' : 'text-zinc-600 bg-zinc-100 hover:bg-zinc-200'
            }`}
          >
            Configs
          </button>
          <button 
            onClick={() => setActiveTab('users')}
            className={`whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
              activeTab === 'users' ? 'bg-zinc-950 text-white shadow-sm' : 'text-zinc-600 bg-zinc-100 hover:bg-zinc-200'
            }`}
          >
            Assets
          </button>
        </div>

        {/* MAIN BODY PANEL */}
        <main className="flex-1 p-6 max-w-5xl w-full mx-auto">
          {activeTab === 'analytics' && (
            <div className="flex flex-col gap-6">
            {/* GRID METRICS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-zinc-100 p-4 rounded-2xl shadow-sm flex flex-col justify-between">
                <span className="text-[10px] text-zinc-400 font-mono font-bold uppercase tracking-wider">Gross System Revenue</span>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-xl font-black font-mono text-zinc-900">ZMW {grossSalesVolume.toFixed(2)}</span>
                </div>
                <span className="text-[9px] text-zinc-400 mt-1">Cumulated active checkout volume</span>
              </div>

              <div className="bg-white border border-rose-100 p-4 rounded-2xl shadow-sm border-l-4 border-l-rose-500 flex flex-col justify-between">
                <span className="text-[10px] text-rose-600 font-mono font-bold uppercase tracking-wider">Platform Commission</span>
                <div className="mt-2">
                  <span className="text-xl font-black font-mono text-rose-600">ZMW {systemCommissionCollected.toFixed(2)}</span>
                </div>
                <span className="text-[9px] text-zinc-400 mt-1">Net system cut ({commissionRate}%)</span>
              </div>

              <div className="bg-white border border-zinc-100 p-4 rounded-2xl shadow-sm flex flex-col justify-between">
                <span className="text-[10px] text-zinc-400 font-mono font-bold uppercase tracking-wider">Master Orders Placed</span>
                <div className="mt-2">
                  <span className="text-xl font-black font-mono text-zinc-900">{totalOrdersCount} orders</span>
                </div>
                <span className="text-[9px] text-emerald-600 mt-1 font-bold">✓ {completedOrders.length} Completed drops</span>
              </div>

              <div className="bg-white border border-zinc-100 p-4 rounded-2xl shadow-sm flex flex-col justify-between">
                <span className="text-[10px] text-zinc-400 font-mono font-bold uppercase tracking-wider">Network Assets Count</span>
                <div className="mt-2">
                  <span className="text-xl font-black font-mono text-zinc-900">{restaurants.length + riders.length}</span>
                </div>
                <span className="text-[9px] text-zinc-400 mt-1">Kitchens: {restaurants.length} | Couriers: {riders.length}</span>
              </div>
            </div>

            {/* DYNAMIC SYSTEM BAR GRAPHS */}
            <div className="bg-white border border-zinc-100 rounded-2xl p-5 shadow-sm">
              <h3 className="font-extrabold text-xs text-zinc-900 uppercase tracking-wider mb-4">
                Regional Order Density Chart (Zambian Kwacha)
              </h3>
              
              <div className="flex flex-col gap-4">
                {restaurants.map((rest) => {
                  const rOrders = orders.filter(o => o.restaurantId === rest.id && o.status === 'delivered');
                  const rSales = rOrders.reduce((sum, o) => sum + o.subtotal, 0);
                  const maxSales = Math.max(...restaurants.map(r => orders.filter(o => o.restaurantId === r.id && o.status === 'delivered').reduce((sum, o) => sum + o.subtotal, 0)), 1);
                  const pct = Math.max(5, (rSales / maxSales) * 100);

                  return (
                    <div key={rest.id} className="text-xs">
                      <div className="flex justify-between font-mono mb-1 text-zinc-600">
                        <span className="font-sans font-semibold text-zinc-800">{rest.name}</span>
                        <span>ZMW {rSales.toFixed(2)} ({rOrders.length} drops)</span>
                      </div>
                      <div className="w-full bg-zinc-100 h-4 rounded-full overflow-hidden flex">
                        <div 
                          style={{ width: `${pct}%` }} 
                          className="bg-rose-600 h-full transition-all duration-500"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* MASTER ORDERS TAB */}
        {activeTab === 'orders' && (
          <div>
            <h3 className="font-extrabold text-sm text-zinc-900 uppercase tracking-wider mb-4">
              Consolidated Transaction Log ({orders.length})
            </h3>

            <div className="flex flex-col gap-3">
              {orders.length > 0 ? (
                orders.map((order) => (
                  <div key={order.id} className="bg-white border border-zinc-200 rounded-2xl p-4 shadow-sm text-xs">
                    <div className="flex justify-between items-start pb-3 border-b border-zinc-100 font-mono">
                      <div>
                        <strong>{order.id}</strong>
                        <span className="text-[10px] text-zinc-400 block mt-0.5">{order.restaurantName}</span>
                      </div>

                      <div className="text-right">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          order.status === 'delivered' ? 'bg-green-50 text-green-600 border border-green-100' :
                          order.status === 'cancelled' ? 'bg-zinc-100 text-zinc-400' :
                          'bg-rose-50 text-rose-600 border border-rose-100'
                        }`}>
                          {order.status.replace('_', ' ')}
                        </span>
                      </div>
                    </div>

                    <div className="py-3 flex flex-col gap-1 border-b border-zinc-50 font-mono text-[11px] text-zinc-500">
                      <div>Customer: <strong className="text-zinc-700 font-sans">{order.customerName}</strong> ({order.customerPhone})</div>
                      <div>Address: <strong className="text-zinc-700 font-sans">{order.customerAddress}</strong></div>
                      <div>Meals: <strong className="text-zinc-700 font-sans">{order.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}</strong></div>
                      {order.riderName && <div>Rider Assigned: <strong className="text-emerald-600 font-sans">{order.riderName}</strong></div>}
                    </div>

                    {/* Developer Override Actions for Simulation Comfort */}
                    <div className="pt-3 flex justify-between items-center text-xs">
                      <div className="font-mono text-zinc-500">
                        Total Payout: <strong className="text-zinc-800">ZMW {order.total.toFixed(2)}</strong>
                      </div>

                      {order.status !== 'delivered' && order.status !== 'cancelled' && (
                        <div className="flex gap-2">
                          <button 
                            onClick={() => updateOrderStatus(order.id, 'delivered')}
                            className="bg-zinc-900 hover:bg-black font-bold text-[10px] text-white py-1 px-2.5 rounded-lg cursor-pointer transition"
                          >
                            Force Deliver
                          </button>
                          <button 
                            onClick={() => updateOrderStatus(order.id, 'cancelled')}
                            className="bg-zinc-200 hover:bg-zinc-300 font-bold text-[10px] text-zinc-600 py-1 px-2.5 rounded-lg cursor-pointer transition"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 bg-white border border-zinc-200 rounded-2xl p-6 text-zinc-400">
                  <AlertCircle className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
                  <span>No orders placed across the sandbox platform yet.</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* PROMOS TAB */}
        {activeTab === 'promos' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* CREATE PROMO FORM */}
            <div className="bg-white border border-zinc-200 rounded-2xl p-4 shadow-sm self-start text-xs">
              <h3 className="font-extrabold text-sm text-zinc-900 uppercase tracking-wider mb-4 flex items-center gap-1">
                <Percent className="w-4 h-4 text-rose-500" />
                Create Coupon
              </h3>

              <form onSubmit={handleCreatePromo} className="flex flex-col gap-3.5">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Coupon Code</label>
                  <input 
                    type="text" 
                    placeholder="e.g. MONGOOSE50"
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2.5 focus:outline-none focus:border-rose-500 font-mono uppercase"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Discount Type</label>
                  <select 
                    value={newPromoType} 
                    onChange={(e) => setNewPromoType(e.target.value as any)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2.5 focus:outline-none focus:border-rose-500"
                  >
                    <option value="percentage">Percentage Off (%)</option>
                    <option value="fixed">Fixed Amount Off (ZMW)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Value (e.g. 15 for 15%)</label>
                  <input 
                    type="number" 
                    placeholder="e.g. 20"
                    value={newPromoVal}
                    onChange={(e) => setNewPromoVal(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2.5 focus:outline-none focus:border-rose-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Min Order Requirement (ZMW)</label>
                  <input 
                    type="number" 
                    placeholder="e.g. 100"
                    value={newPromoMin}
                    onChange={(e) => setNewPromoMin(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2.5 focus:outline-none focus:border-rose-500 font-mono"
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold py-2 px-4 rounded-xl shadow cursor-pointer transition text-center uppercase mt-1"
                >
                  Publish Coupon
                </button>
              </form>
            </div>

            {/* PROMO CODES LIST */}
            <div className="lg:col-span-2 flex flex-col gap-3">
              <h3 className="font-extrabold text-sm text-zinc-900 uppercase tracking-wider mb-1">
                Active Promotional Codes
              </h3>
              
              {promos.map((promo) => (
                <div key={promo.code} className="bg-white border border-zinc-100 rounded-xl p-3.5 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-black font-mono text-zinc-900 bg-zinc-100 px-2.5 py-1 rounded text-sm select-all">
                      {promo.code}
                    </span>
                    <span className="text-[10px] text-zinc-400 ml-3 font-mono">
                      Min order: ZMW {promo.minOrderValue}
                    </span>
                    <p className="text-[11px] text-zinc-500 mt-2 font-mono">
                      Discount: <strong className="text-rose-600">{promo.value}{promo.discountType === 'percentage' ? '%' : ' ZMW'} Off</strong>
                    </p>
                  </div>

                  {/* Toggle coupon active state */}
                  <button 
                    onClick={() => togglePromoCode(promo.code)}
                    className={`font-semibold py-1 px-2.5 rounded-lg text-[10px] cursor-pointer transition ${
                      promo.isActive 
                        ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' 
                        : 'bg-zinc-100 text-zinc-400 border border-zinc-200'
                    }`}
                  >
                    {promo.isActive ? 'Active' : 'Disabled'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* FEES & COMMISSION SETTINGS TAB */}
        {activeTab === 'fees' && (
          <div className="max-w-md mx-auto bg-white border border-zinc-200 rounded-2xl p-5 shadow-sm text-xs">
            <h3 className="font-extrabold text-sm text-zinc-900 uppercase tracking-wider mb-5 flex items-center gap-1">
              <Settings2 className="w-4 h-4 text-rose-500" />
              Configure System Constants
            </h3>

            <div className="flex flex-col gap-6">
              {/* Delivery Fee */}
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-2">
                  Global Courier Delivery Fee: <strong className="text-zinc-800 font-mono">ZMW {deliveryFeeRate.toFixed(2)}</strong>
                </label>
                <input 
                  type="range" 
                  min={5} 
                  max={50} 
                  step={1}
                  value={deliveryFeeRate}
                  onChange={(e) => setDeliveryFeeRate(parseFloat(e.target.value))}
                  className="w-full accent-rose-600 cursor-ew-resize"
                />
                <div className="flex justify-between text-[10px] text-zinc-400 font-mono mt-1">
                  <span>ZMW 5.00</span>
                  <span>ZMW 50.00</span>
                </div>
              </div>

              {/* Commission Fee */}
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-2">
                  HQ Commission Deducted from Kitchens: <strong className="text-rose-600 font-mono">{commissionRate}%</strong>
                </label>
                <input 
                  type="range" 
                  min={0} 
                  max={30} 
                  step={1}
                  value={commissionRate}
                  onChange={(e) => setCommissionRate(parseFloat(e.target.value))}
                  className="w-full accent-rose-600 cursor-ew-resize"
                />
                <div className="flex justify-between text-[10px] text-zinc-400 font-mono mt-1">
                  <span>0% (Free)</span>
                  <span>30% (High-Tier)</span>
                </div>
              </div>

              {/* Info warning */}
              <div className="bg-rose-50 border border-rose-100 text-rose-800 p-3 rounded-xl text-[10px] flex gap-2 leading-relaxed">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>Editing these parameters immediately updates checkout receipts in the Customer App and settlement statements in the Restaurant portal.</span>
              </div>
            </div>
          </div>
        )}

        {/* ASSETS MONITOR TAB */}
        {activeTab === 'users' && (
          <div className="flex flex-col gap-6">
            
            {/* RESTAURANT NETWORK */}
            <div>
              <h3 className="font-extrabold text-sm text-zinc-900 uppercase tracking-wider mb-3">
                Registered Kitchen Network ({restaurants.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {restaurants.map((rest) => (
                  <div key={rest.id} className="bg-white border border-zinc-100 p-3 rounded-xl flex gap-3 items-center text-xs shadow-xs">
                    <span className="text-xl bg-zinc-50 border p-2 rounded-lg">{rest.logo}</span>
                    <div className="flex-1">
                      <strong className="text-zinc-800 block truncate">{rest.name}</strong>
                      <span className="text-[10px] text-zinc-400 block font-mono">{rest.cuisine}</span>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-bold text-amber-500 font-mono flex items-center gap-0.5 justify-end">
                        <Star className="w-3 h-3 fill-amber-500" />
                        {rest.rating}
                      </span>
                      <span className="text-[9px] text-zinc-400 font-mono">Menu count: {rest.menu.length}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* COURIER SQUAD */}
            <div>
              <h3 className="font-extrabold text-sm text-zinc-900 uppercase tracking-wider mb-3">
                Active Courier Assets ({riders.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {riders.map((rider) => (
                  <div key={rider.id} className="bg-white border border-zinc-100 p-3 rounded-xl flex justify-between items-center text-xs shadow-xs">
                    <div className="flex items-center gap-3">
                      <span className="text-xl bg-zinc-50 border p-2 rounded-lg">🛵</span>
                      <div>
                        <strong className="text-zinc-800 block">{rider.name}</strong>
                        <span className="text-[10px] text-zinc-400 font-mono">{rider.phone}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className={`px-2 py-0.5 rounded-[5px] text-[9px] font-bold font-mono uppercase ${
                        rider.isOnline ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-zinc-100 text-zinc-400'
                      }`}>
                        {rider.isOnline ? 'ONLINE' : 'OFFLINE'}
                      </span>
                      <span className="text-[9px] text-zinc-400 font-mono block mt-1">Earnings: ZMW {rider.earnings.toFixed(2)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
      </div>
    </div>
  );
};
