/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { CustomerApp } from './components/CustomerApp';
import { RestaurantApp } from './components/RestaurantApp';
import { RiderApp } from './components/RiderApp';
import { AdminDashboard } from './components/AdminDashboard';
import { RoleSwitcher } from './components/RoleSwitcher';

function MainAppContent() {
  const { currentRole } = useApp();

  return (
    <div className="min-h-screen bg-zinc-50 font-sans antialiased text-zinc-900 selection:bg-rose-500 selection:text-white">
      {/* Dynamic App Router based on simulated active role */}
      {currentRole === 'customer' && <CustomerApp />}
      {currentRole === 'restaurant' && <RestaurantApp />}
      {currentRole === 'rider' && <RiderApp />}
      {currentRole === 'admin' && <AdminDashboard />}

      {/* Floating simulator developer toolbar overlay */}
      <RoleSwitcher />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainAppContent />
    </AppProvider>
  );
}

