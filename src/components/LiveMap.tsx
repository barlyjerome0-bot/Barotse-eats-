/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useRef } from 'react';
import { Order } from '../types';
import { motion } from 'motion/react';
import { MapPin, Navigation, Home, Store, Compass } from 'lucide-react';

interface LiveMapProps {
  activeOrder?: Order;
  heightClass?: string;
}

// Fixed coordinate grid for landmarks
const MAP_COORDS = {
  river: "M 5 0 Q 25 150 15 300 T 5 600",
  roads: [
    { name: "Zambezi Highway", d: "M 0 150 H 600" },
    { name: "Limulunga Road", d: "M 300 0 V 600" },
    { name: "Barotse Crescent", d: "M 100 150 Q 300 400 500 150" },
    { name: "Sefula Way", d: "M 150 450 Q 300 300 450 450" }
  ],
  landmarks: [
    { name: "Mongu Harbour", x: 60, y: 80, icon: "⚓" },
    { name: "Limulunga Palace", x: 480, y: 80, icon: "👑" },
    { name: "Mulambwa Square", x: 320, y: 280, icon: "🏢" },
    { name: "Sefula Mission", x: 120, y: 520, icon: "⛪" }
  ]
};

// Map restaurant ID to coordinates
const getRestaurantCoords = (id: string) => {
  switch (id) {
    case 'rest-1': return { x: 260, y: 150, name: 'Zambezi Bream' };
    case 'rest-2': return { x: 380, y: 220, name: 'Mongu Royal Pizza' };
    case 'rest-3': return { x: 300, y: 380, name: 'Sefula Delights' };
    case 'rest-4': return { x: 420, y: 320, name: 'Alendo Shakes' };
    default: return { x: 300, y: 200, name: 'Restaurant' };
  }
};

// Seed-based customer coordinates
const getCustomerCoords = (orderId: string) => {
  const num = parseInt(orderId.replace(/\D/g, '')) || 5;
  const x = 120 + (num % 6) * 60;
  const y = 350 + (num % 5) * 45;
  return { x, y };
};

export const LiveMap: React.FC<LiveMapProps> = ({ activeOrder, heightClass = "h-[350px]" }) => {
  const [riderPos, setRiderPos] = useState({ x: 150, y: 100 });
  const [animationProgress, setAnimationProgress] = useState(0);
  
  const restCoords = activeOrder ? getRestaurantCoords(activeOrder.restaurantId) : { x: 300, y: 200, name: 'Restaurant' };
  const custCoords = activeOrder ? getCustomerCoords(activeOrder.id) : { x: 450, y: 450 };
  const idleRiderCoords = { x: 150, y: 100 };

  // Smoothly animate rider position based on Order Status
  useEffect(() => {
    if (!activeOrder) {
      setRiderPos(idleRiderCoords);
      return;
    }

    const status = activeOrder.status;
    let start = { ...idleRiderCoords };
    let end = { ...idleRiderCoords };
    let speed = 2000; // ms for the path

    if (status === 'assigned') {
      start = idleRiderCoords;
      end = { x: restCoords.x, y: restCoords.y };
      speed = 3500;
    } else if (status === 'picked_up') {
      start = { x: restCoords.x, y: restCoords.y };
      end = { x: custCoords.x, y: custCoords.y };
      speed = 5000;
    } else if (status === 'delivered') {
      setRiderPos({ x: custCoords.x, y: custCoords.y });
      return;
    } else {
      // Pending / Preparing: rider is at starting point or idle
      setRiderPos(idleRiderCoords);
      return;
    }

    let startTime = Date.now();
    let animFrame: number;

    const animate = () => {
      const now = Date.now();
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / speed, 1);
      
      setAnimationProgress(progress);

      // Linear interpolation with a slight Bezier curve to make roads look followed
      const currentX = start.x + (end.x - start.x) * progress;
      // Add a slight arc offset for secondary dimension to make path organic
      const curveOffset = Math.sin(progress * Math.PI) * 30;
      const currentY = start.y + (end.y - start.y) * progress + (start.x !== end.x ? curveOffset : 0);

      setRiderPos({ x: currentX, y: currentY });

      if (progress < 1) {
        animFrame = requestAnimationFrame(animate);
      }
    };

    animFrame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animFrame);
    };
  }, [activeOrder?.status, activeOrder?.id, activeOrder?.restaurantId]);

  return (
    <div className={`relative w-full rounded-2xl bg-zinc-950 overflow-hidden border border-zinc-800 ${heightClass}`}>
      {/* Grid background overlay */}
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#e11d48_1px,transparent_1px)] [background-size:16px_16px]"></div>
      
      {/* Simulation Info Overlay */}
      <div className="absolute top-3 left-3 z-10 bg-zinc-900/90 backdrop-blur-md px-3 py-2 rounded-lg border border-zinc-800 text-[11px] font-mono text-zinc-300">
        <div className="flex items-center gap-1.5 text-rose-500 font-bold uppercase tracking-wider mb-0.5">
          <Compass className="w-3.5 h-3.5 animate-spin-slow" />
          Live GPS Feed
        </div>
        <div>Region: Mongu, Barotseland</div>
        {activeOrder ? (
          <div className="text-zinc-400 mt-1">
            Order: <span className="text-white font-bold">{activeOrder.id}</span><br />
            Rider Status: <span className="text-green-400 font-bold capitalize">{activeOrder.status.replace('_', ' ')}</span>
          </div>
        ) : (
          <div className="text-zinc-500 mt-1">Status: Monitoring area</div>
        )}
      </div>

      {/* SVG Canvas Map */}
      <svg 
        viewBox="0 0 600 600" 
        className="w-full h-full object-cover select-none opacity-90"
      >
        {/* Zambezi River Floodplain */}
        <path 
          d={MAP_COORDS.river} 
          fill="none" 
          stroke="#0284c7" 
          strokeWidth="32" 
          strokeOpacity="0.2" 
          strokeLinecap="round" 
        />
        <path 
          d={MAP_COORDS.river} 
          fill="none" 
          stroke="#0ea5e9" 
          strokeWidth="12" 
          strokeOpacity="0.5" 
          strokeLinecap="round" 
          className="animate-pulse"
        />

        {/* City Road Networks */}
        {MAP_COORDS.roads.map((road, idx) => (
          <g key={idx}>
            <path 
              d={road.d} 
              fill="none" 
              stroke="#27272a" 
              strokeWidth="6" 
              strokeLinecap="round" 
            />
            <path 
              d={road.d} 
              fill="none" 
              stroke="#3f3f46" 
              strokeWidth="2" 
              strokeDasharray="4 6" 
              strokeLinecap="round" 
            />
          </g>
        ))}

        {/* Traditional Landmarks */}
        {MAP_COORDS.landmarks.map((landmark, idx) => (
          <g key={idx} transform={`translate(${landmark.x}, ${landmark.y})`}>
            <circle r="14" fill="#18181b" stroke="#3f3f46" strokeWidth="1" />
            <text y="4" textAnchor="middle" className="text-[12px]">{landmark.icon}</text>
            <text y="24" textAnchor="middle" fill="#71717a" className="text-[9px] font-mono font-medium">
              {landmark.name}
            </text>
          </g>
        ))}

        {/* Paths when Order Active */}
        {activeOrder && (
          <>
            {/* Draw delivery path */}
            <path 
              d={`M ${restCoords.x} ${restCoords.y} Q ${(restCoords.x + custCoords.x)/2} ${(restCoords.y + custCoords.y)/2 - 30} ${custCoords.x} ${custCoords.y}`}
              fill="none"
              stroke="#e11d48"
              strokeWidth="3"
              strokeDasharray="6 4"
              strokeOpacity="0.6"
            />
          </>
        )}

        {/* Restaurant Pin */}
        {activeOrder && (
          <g transform={`translate(${restCoords.x}, ${restCoords.y - 12})`}>
            <circle r="22" fill="#e11d48" fillOpacity="0.15" className="animate-ping" />
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="#e11d48" transform="translate(-12, -12) scale(1)" />
            <text y="-14" textAnchor="middle" fill="#ffffff" className="text-[10px] font-mono bg-black font-semibold px-1 py-0.5 rounded">
              {restCoords.name}
            </text>
          </g>
        )}

        {/* Customer Pin */}
        {activeOrder && (
          <g transform={`translate(${custCoords.x}, ${custCoords.y - 12})`}>
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="#ffffff" transform="translate(-12, -12) scale(1)" />
            <circle r="4" fill="#000000" y="-3"/>
            <text y="-14" textAnchor="middle" fill="#a1a1aa" className="text-[9px] font-mono">
              Deliver To
            </text>
          </g>
        )}

        {/* Active Moving Rider Pin */}
        <g transform={`translate(${riderPos.x}, ${riderPos.y})`}>
          <circle r="18" fill="#10b981" fillOpacity="0.2" className="animate-pulse" />
          <circle r="10" fill="#10b981" stroke="#ffffff" strokeWidth="2" />
          <text y="4" textAnchor="middle" fill="#ffffff" className="text-[10px] font-bold">🛵</text>
          {activeOrder && (
            <text y="-16" textAnchor="middle" fill="#10b981" className="text-[9px] font-mono font-bold bg-zinc-900 px-1 py-0.5 rounded border border-zinc-800">
              {activeOrder.riderName?.split(' ')[0] || 'Rider'}
            </text>
          )}
        </g>
      </svg>

      {/* Legend Panel bottom right */}
      <div className="absolute bottom-3 right-3 bg-zinc-900/90 backdrop-blur-md px-2 py-1.5 rounded-lg border border-zinc-800 flex items-center gap-3 text-[10px] text-zinc-400">
        <div className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 bg-rose-500 rounded-full inline-block"></span>
          <span>Restaurant</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 bg-white rounded-full inline-block"></span>
          <span>Customer</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full inline-block"></span>
          <span>Rider</span>
        </div>
      </div>
    </div>
  );
};
