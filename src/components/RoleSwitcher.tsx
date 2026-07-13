/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Sparkles, Terminal, Bell, HelpCircle } from 'lucide-react';

export const RoleSwitcher: React.FC = () => {
  const { currentRole, setCurrentRole, orders, notifications } = useApp();
  const [isOpen, setIsOpen] = useState(true);

  // Active state counts to trigger dynamic notification badges on the buttons
  const pendingKitchenOrders = orders.filter(o => o.status === 'pending').length;
  const readyRiderJobs = orders.filter(o => o.status === 'ready' && !o.riderId).length;
  const activeDeliveries = orders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled').length;

  const roles = [
    { 
      id: 'customer' as const, 
      name: 'Customer App', 
      emoji: '👤', 
      color: 'hover:bg-rose-50 hover:text-rose-600',
      activeColor: 'bg-rose-600 text-white border-rose-600',
      badge: 0
    },
    { 
      id: 'restaurant' as const, 
      name: 'Restaurant App', 
      emoji: '🏬', 
      color: 'hover:bg-amber-50 hover:text-amber-600',
      activeColor: 'bg-amber-500 text-white border-amber-500',
      badge: pendingKitchenOrders 
    },
    { 
      id: 'rider' as const, 
      name: 'Rider App', 
      emoji: '🛵', 
      color: 'hover:bg-emerald-50 hover:text-emerald-600',
      activeColor: 'bg-emerald-600 text-white border-emerald-600',
      badge: readyRiderJobs
    },
    { 
      id: 'admin' as const, 
      name: 'Admin Desk', 
      emoji: '🛡️', 
      color: 'hover:bg-zinc-100 hover:text-zinc-800',
      activeColor: 'bg-zinc-950 text-white border-zinc-950',
      badge: activeDeliveries
    }
  ];

  return (
    <div className="fixed bottom-14 md:bottom-4 right-4 z-50 flex flex-col items-end gap-2 text-xs">
      {/* Simulation Toggle Trigger */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="bg-zinc-950 border border-zinc-800 text-white font-extrabold px-3 py-2 rounded-xl shadow-lg cursor-pointer flex items-center gap-2 hover:bg-zinc-900 transition"
      >
        <Terminal className="w-4 h-4 text-rose-500 animate-pulse" />
        <span>Simulator Console</span>
        {pendingKitchenOrders + readyRiderJobs > 0 && (
          <span className="w-2.5 h-2.5 bg-rose-600 rounded-full inline-block animate-ping"></span>
        )}
      </button>

      {/* Floating Panel list */}
      {isOpen && (
        <div className="bg-white/95 backdrop-blur-md border border-zinc-200 p-4 rounded-2xl w-72 shadow-xl flex flex-col gap-3 font-sans animate-fade-in text-zinc-800">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
            <div className="flex items-center gap-1.5 font-black text-zinc-900 uppercase tracking-tight text-[11px]">
              <Sparkles className="w-3.5 h-3.5 text-rose-500" />
              <span>Multi-Role Simulation</span>
            </div>
            <span className="text-[9px] bg-zinc-100 text-zinc-500 font-mono py-0.5 px-1.5 rounded font-bold">ZMW Active</span>
          </div>

          <p className="text-[10px] text-zinc-500 leading-relaxed">
            Switch perspectives instantly below to test the active delivery pipeline:
          </p>

          <div className="flex flex-col gap-1.5">
            {roles.map((role) => (
              <button
                key={role.id}
                onClick={() => setCurrentRole(role.id)}
                className={`w-full border border-zinc-200 py-2 px-3 rounded-xl flex items-center justify-between transition cursor-pointer font-bold ${
                  currentRole === role.id ? role.activeColor : `bg-white text-zinc-700 ${role.color}`
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm">{role.emoji}</span>
                  <span>{role.name}</span>
                </div>

                {role.badge > 0 && (
                  <span className={`font-mono text-[9px] font-black w-5 h-5 flex items-center justify-center rounded-full animate-bounce ${
                    currentRole === role.id ? 'bg-white text-zinc-900' : 'bg-rose-600 text-white'
                  }`}>
                    {role.badge}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Quick Sandbox Help Walkthrough */}
          <div className="bg-zinc-50 border border-zinc-100 p-2.5 rounded-xl text-[9px] text-zinc-400 leading-normal font-mono">
            <strong className="text-zinc-600 font-sans text-[10px] block mb-0.5">Quick Tutorial Walkthrough:</strong>
            1. As <span className="font-bold text-rose-600 font-sans">Customer</span>, order Tilapia fish.<br />
            2. Swap to <span className="font-bold text-amber-500 font-sans">Restaurant</span> to accept &amp; pack meal.<br />
            3. Swap to <span className="font-bold text-emerald-600 font-sans">Rider</span> to accept trip &amp; glide on GPS map.<br />
            4. Swap to <span className="font-bold text-zinc-800 font-sans">Admin</span> to view fees &amp; payouts log.
          </div>
        </div>
      )}
    </div>
  );
};
