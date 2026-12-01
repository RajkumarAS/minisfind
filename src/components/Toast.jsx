'use client';

import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export default function Toast() {
  const { toast } = useCart();

  if (!toast) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-fade-in pointer-events-none">
      <div className="bg-gray-900 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-gray-800 pointer-events-auto">
        <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
        <span className="text-xs sm:text-sm font-semibold">{toast}</span>
      </div>
    </div>
  );
}
