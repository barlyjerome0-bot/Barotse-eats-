/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { LiveMap } from './LiveMap';
import { 
  Rider, Order, OrderStatus 
} from '../types';
import { 
  Compass, ToggleLeft, ToggleRight, DollarSign, MapPin, 
  ChevronRight, CheckCircle, Navigation2, AlertCircle, Phone 
} from 'lucide-react';

export const RiderApp: React.FC = () => {
  const {
    currentUser,
    orders,
    riders,
    toggleRiderOnline,
    updateOrderStatus,
    assignRiderToOrder
  } = useApp();

  const [activeTab, setActiveTab] = useState<'orders' | 'history'>('orders');

  // Find the active rider profile
  const myRiderId = currentUser?.riderId || 'rider-1';
  const myRider = riders.find(r => r.id === myRiderId);

  if (!myRider) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center bg-zinc-50 min-h-screen">
        <Compass className="w-12 h-12 text-emerald-500 animate-pulse mb-3" />
        <h3 className="font-bold text-zinc-900">No Associated Rider Profile Found</h3>
        <p className="text-zinc-500 text-xs mt-1">Please log in to a valid delivery courier profile.</p>
      </div>
    );
  }

  // Find available orders in town (status is 'ready', and no rider assigned)
  const availableOrders = orders.filter(o => o.status === 'ready' && !o.riderId);

  // Find active orders assigned to me (status between assigned, picked_up)
  const myActiveOrder = orders.find(
    o => o.riderId === myRiderId && o.status !== 'delivered' && o.status !== 'cancelled'
  );

  // Find my completed delivery records
  const myCompletedOrders = orders.filter(
    o => o.riderId === myRiderId && o.status === 'delivered'
  );

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 pb-20">
      
      {/* HEADER NAVBAR */}
      <header className="sticky top-0 z-30 bg-zinc-950 text-white shadow-md border-b border-rose-950 px-4 py-3">
        <div className="max-w-4xl mx-auto w-full flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xl bg-emerald-600 p-1.5 rounded-lg">🛵</span>
            <div>
              <h1 className="text-md font-black tracking-tight text-white leading-tight">
                {myRider.name}
              </h1>
              <p className="text-[10px] text-zinc-400 font-mono">Barotse Courier Panel</p>
            </div>
          </div>

          {/* Go Online/Offline Toggle button */}
          <button 
            onClick={() => toggleRiderOnline(myRiderId)}
            className="flex items-center gap-2 cursor-pointer border border-zinc-800 bg-zinc-900/90 py-1.5 px-3 rounded-xl transition hover:border-zinc-700"
          >
            <span className="text-[10px] font-mono font-bold tracking-wider text-zinc-300 uppercase">
              {myRider.isOnline ? 'ONLINE • AVAILABLE' : 'OFFLINE'}
            </span>
            {myRider.isOnline ? (
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block animate-pulse"></span>
            ) : (
              <span className="w-2.5 h-2.5 rounded-full bg-zinc-500 inline-block"></span>
            )}
          </button>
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
            <Navigation2 className="w-4 h-4 text-emerald-500" />
            <span>Delivery Console</span>
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg cursor-pointer transition ${
              activeTab === 'history' ? 'bg-zinc-950 text-white shadow-sm' : 'hover:text-zinc-800'
            }`}
          >
            <CheckCircle className="w-4 h-4 text-zinc-400" />
            <span> courier logs ({myCompletedOrders.length})</span>
          </button>
        </div>

        {/* MAIN CONSOLE TAB */}
        {activeTab === 'orders' && (
          <div className="flex flex-col gap-6">
            
            {/* RIDER STATS BANNER */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white border border-zinc-100 p-4 rounded-2xl flex flex-col justify-between shadow-sm">
                <span className="text-[10px] text-zinc-400 font-mono uppercase tracking-wider font-bold">Courier Rewards</span>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className="text-xl font-black font-mono text-emerald-600">ZMW {myRider.earnings.toFixed(2)}</span>
                </div>
                <span className="text-[9px] text-zinc-400 mt-0.5">Includes base delivery fees + tips</span>
              </div>

              <div className="bg-white border border-zinc-100 p-4 rounded-2xl flex flex-col justify-between shadow-sm">
                <span className="text-[10px] text-zinc-400 font-mono uppercase tracking-wider font-bold">Total Trips</span>
                <div className="mt-1">
                  <span className="text-xl font-black font-mono text-zinc-900">{myRider.deliveryCount}</span>
                </div>
                <span className="text-[9px] text-zinc-400 mt-0.5">Successful drop-offs</span>
              </div>
            </div>

            {/* IF OFFLINE REMINDER */}
            {!myRider.isOnline && (
              <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-2xl text-xs flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-extrabold mb-1">You are currently offline</h4>
                  <p className="text-[11px] leading-relaxed text-amber-700">
                    To see pending delivery opportunities, accept orders from local kitchens, and earn trip payouts, please toggle your courier status to <strong>Online</strong> in the top header.
                  </p>
                </div>
              </div>
            )}

            {/* ACTIVE DELIVERIES ASSIGNED TO COUPLES */}
            {myRider.isOnline && myActiveOrder && (
              <div className="flex flex-col gap-4">
                <h3 className="font-extrabold text-sm text-zinc-900 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                  </span>
                  My Current Delivery Task
                </h3>

                {/* Simulated GPS Navigation Map */}
                <LiveMap activeOrder={myActiveOrder} />

                {/* Interactive Courier Console controls */}
                <div className="bg-white border border-zinc-200 rounded-2xl p-4 shadow-sm">
                  <div className="flex items-center justify-between pb-3 border-b border-zinc-100 text-xs">
                    <div>
                      Order Reference: <span className="font-bold font-mono">{myActiveOrder.id}</span>
                    </div>
                    <span className="bg-emerald-50 text-emerald-600 border border-emerald-100 font-bold px-2.5 py-0.5 rounded font-mono uppercase text-[9px]">
                      {myActiveOrder.status.replace('_', ' ')}
                    </span>
                  </div>

                  {/* Route points */}
                  <div className="py-4 border-b border-zinc-50 flex flex-col gap-4 text-xs font-mono">
                    <div className="flex items-start gap-2.5">
                      <div className="bg-rose-50 text-rose-600 p-1 rounded-md text-sm font-sans">🏬</div>
                      <div>
                        <span className="text-[10px] text-zinc-400 block font-bold uppercase tracking-wider">Pickup From</span>
                        <span className="font-bold text-zinc-800 font-sans">{myActiveOrder.restaurantName}</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <div className="bg-zinc-100 text-zinc-800 p-1 rounded-md text-sm font-sans">🏠</div>
                      <div>
                        <span className="text-[10px] text-zinc-400 block font-bold uppercase tracking-wider">Deliver To</span>
                        <span className="font-bold text-zinc-800 font-sans">{myActiveOrder.customerName} ({myActiveOrder.customerPhone})</span>
                        <p className="text-[11px] text-zinc-500 mt-1 leading-snug">{myActiveOrder.customerAddress}</p>
                      </div>
                    </div>
                  </div>

                  {/* Pricing info */}
                  <div className="py-3 text-xs flex justify-between items-center font-mono">
                    <div className="text-zinc-500">
                      Payment Type: <span className="font-bold text-zinc-800 uppercase">{myActiveOrder.paymentMethod.replace('_', ' ')}</span>
                    </div>
                    <div className="text-zinc-500">
                      Amount: <span className="font-bold text-rose-600">ZMW {myActiveOrder.total.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Active Phase Triggers */}
                  <div className="mt-3">
                    {myActiveOrder.status === 'assigned' && (
                      <button 
                        onClick={() => updateOrderStatus(myActiveOrder.id, 'picked_up')}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-3 rounded-xl shadow cursor-pointer transition uppercase text-center"
                      >
                        ✅ Confirm Picked Up from Kitchen
                      </button>
                    )}

                    {myActiveOrder.status === 'picked_up' && (
                      <button 
                        onClick={() => updateOrderStatus(myActiveOrder.id, 'delivered')}
                        className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs py-3 rounded-xl shadow cursor-pointer transition uppercase text-center"
                      >
                        🏁 Confirm Delivered to Customer
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* AVAILABLE DELIVERY OFFERS */}
            {myRider.isOnline && !myActiveOrder && (
              <div>
                <h3 className="font-extrabold text-sm text-zinc-900 uppercase tracking-wider mb-3">
                  Available Delivery Requests ({availableOrders.length})
                </h3>

                <div className="flex flex-col gap-3">
                  {availableOrders.length > 0 ? (
                    availableOrders.map((order) => (
                      <div key={order.id} className="bg-white border border-zinc-200 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="font-bold text-zinc-800 font-mono">{order.id}</span>
                            <span className="bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded text-[9px] font-mono">
                              Pickup Ready
                            </span>
                          </div>

                          <div className="flex flex-col gap-1 font-mono text-[11px] text-zinc-500">
                            <div>
                              Kitchen: <strong className="text-zinc-800 font-sans">{order.restaurantName}</strong>
                            </div>
                            <div>
                              Dropoff: <strong className="text-zinc-800 font-sans">{order.customerAddress.split(',')[0]}</strong>
                            </div>
                          </div>
                        </div>

                        {/* Earnings Quote & Accept CTA */}
                        <div className="flex items-center md:flex-col justify-between w-full md:w-auto border-t md:border-t-0 border-zinc-50 pt-3 md:pt-0 gap-3">
                          <div className="text-left md:text-right">
                            <span className="text-[10px] text-zinc-400 font-mono block">Estimated payout:</span>
                            <strong className="text-base font-black font-mono text-emerald-600">ZMW {(20.0 + order.deliveryFee).toFixed(2)}</strong>
                          </div>

                          <button 
                            onClick={() => assignRiderToOrder(order.id, myRiderId)}
                            className="bg-zinc-900 hover:bg-black font-bold text-xs text-white py-1.5 px-3.5 rounded-lg cursor-pointer transition shadow"
                          >
                            Accept Job
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-10 bg-white border border-zinc-200 rounded-2xl p-6 text-zinc-400 text-xs">
                      <AlertCircle className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
                      <span>No pending deliveries. Orders packed and ready will appear here.</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* DELIVERY LOGS TAB */}
        {activeTab === 'history' && (
          <div>
            <h3 className="font-extrabold text-sm text-zinc-900 uppercase tracking-wider mb-4">
              My Completed Journeys ({myCompletedOrders.length})
            </h3>

            <div className="flex flex-col gap-2">
              {myCompletedOrders.length > 0 ? (
                myCompletedOrders.map((order) => (
                  <div key={order.id} className="bg-white border border-zinc-100 rounded-xl p-3 flex justify-between items-center text-xs">
                    <div>
                      <span className="font-bold font-mono text-zinc-800">{order.id}</span>
                      <div className="text-zinc-500 mt-1">
                        Picked up from <strong className="text-zinc-700">{order.restaurantName}</strong>
                      </div>
                      <div className="text-[10px] text-zinc-400 font-mono">
                        Delivered to {order.customerName}
                      </div>
                    </div>

                    <div className="text-right font-mono">
                      <span className="font-black text-emerald-600 block text-xs">+ ZMW {(20.0 + order.deliveryFee).toFixed(2)}</span>
                      <span className="text-[10px] text-zinc-400 font-mono">Success</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 bg-white border border-zinc-100 rounded-2xl p-6 text-zinc-400 text-xs">
                  No completed trips recorded in this profile session.
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
