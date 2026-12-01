'use client';

import React, { useState } from 'react';
import { Truck, Search, CheckCircle2, Package, ArrowRight } from 'lucide-react';

export default function TrackOrderPage() {
  const [orderId, setOrderId] = useState('');
  const [phoneOrEmail, setPhoneOrEmail] = useState('');
  const [status, setStatus] = useState(null);

  const handleTrack = (e) => {
    e.preventDefault();
    if (!orderId || !phoneOrEmail) return;

    setStatus({
      orderId: orderId.toUpperCase(),
      courier: 'Bluedart Express',
      awb: 'BLU789218902',
      status: 'In Transit — Out for Delivery',
      expected: 'Tomorrow by 4:00 PM',
      steps: [
        { label: 'Order Confirmed', date: 'Yesterday, 10:30 AM', done: true },
        { label: 'Packed & Dispatched from Tiruppur Hub', date: 'Yesterday, 06:15 PM', done: true },
        { label: 'In Transit to Local Delivery Center', date: 'Today, 08:00 AM', done: true },
        { label: 'Out for Delivery', date: 'Pending', done: false },
      ],
    });
  };

  return (
    <div className="bg-gray-50 min-h-screen py-12 sm:py-16">
      <div className="max-w-xl mx-auto px-4">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-white border border-gray-200 text-brand-accent flex items-center justify-center mx-auto mb-3 shadow-sm">
            <Truck className="w-6 h-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-950 uppercase tracking-tight">
            Track Your Order
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Enter your Minisfind Order ID and contact details to get real-time live tracking.
          </p>
        </div>

        {/* Tracking Input Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-200">
          <form onSubmit={handleTrack} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-1.5">
                Order Number
              </label>
              <input
                type="text"
                required
                placeholder="e.g. MF-84920"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm outline-none focus:border-brand-dark uppercase font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-1.5">
                Phone Number or Email
              </label>
              <input
                type="text"
                required
                placeholder="Enter 10-digit mobile number or email"
                value={phoneOrEmail}
                onChange={(e) => setPhoneOrEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm outline-none focus:border-brand-dark"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-brand-dark hover:bg-black text-white text-xs font-bold uppercase tracking-wider transition shadow-md flex items-center justify-center gap-2"
            >
              <Search className="w-4 h-4" />
              <span>Track Shipment</span>
            </button>
          </form>

          {/* Results State */}
          {status && (
            <div className="mt-8 pt-6 border-t border-gray-100 animate-fade-in space-y-5">
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1">
                <div className="flex justify-between items-center font-bold">
                  <span>Order {status.orderId}</span>
                  <span className="text-emerald-700 uppercase">{status.status}</span>
                </div>
                <p>Courier: {status.courier} (AWB: {status.awb})</p>
                <p className="font-semibold text-emerald-800">Expected Delivery: {status.expected}</p>
              </div>

              {/* Timeline */}
              <div className="space-y-4 pl-2">
                {status.steps.map((step, idx) => (
                  <div key={idx} className="flex gap-3 relative">
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                          step.done ? 'bg-emerald-500 text-white' : 'bg-gray-200 text-gray-500'
                        }`}
                      >
                        ✓
                      </div>
                      {idx !== status.steps.length - 1 && (
                        <div className={`w-0.5 h-10 ${step.done ? 'bg-emerald-400' : 'bg-gray-200'}`} />
                      )}
                    </div>
                    <div className="text-xs">
                      <p className={`font-bold ${step.done ? 'text-gray-900' : 'text-gray-400'}`}>
                        {step.label}
                      </p>
                      <p className="text-gray-400 text-[11px]">{step.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
