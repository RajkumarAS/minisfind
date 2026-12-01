'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Truck, Search, CheckCircle2, Package, Sparkles, User, ChevronRight } from 'lucide-react';
import AccountAuthModal from '@/components/AccountAuthModal';

export default function TrackOrderPage() {
  const [user, setUser] = useState(null);
  const [myOrders, setMyOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const [orderId, setOrderId] = useState('');
  const [phoneOrEmail, setPhoneOrEmail] = useState('');
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackError, setTrackError] = useState('');
  const [status, setStatus] = useState(null);

  const loadMyOrders = async () => {
    let parsedUser = null;
    try {
      const raw = localStorage.getItem('minisfind_user');
      parsedUser = raw ? JSON.parse(raw) : null;
    } catch {}
    setUser(parsedUser);

    if (parsedUser?.phone) {
      setLoadingOrders(true);
      try {
        const res = await fetch(
          `/api/orders/track?phone=${encodeURIComponent(parsedUser.phone)}`,
          { cache: 'no-store' }
        );
        if (res.ok) {
          const data = await res.json();
          setMyOrders(Array.isArray(data.orders) ? data.orders : []);
        }
      } catch {
      } finally {
        setLoadingOrders(false);
      }
    } else {
      setMyOrders([]);
    }
  };

  useEffect(() => {
    loadMyOrders();
    try {
      const params = new URLSearchParams(window.location.search);
      const qId = params.get('id');
      if (qId) {
        setOrderId(qId.toUpperCase());
        fetchOrderById(qId.toUpperCase());
      }
    } catch {}

    window.addEventListener('storage', loadMyOrders);
    return () => window.removeEventListener('storage', loadMyOrders);
  }, []);

  const fetchOrderById = async (lookupId) => {
    const cleanId = String(lookupId || orderId).trim().toUpperCase();
    if (!cleanId) return;
    setTrackError('');
    setTrackingLoading(true);
    try {
      const res = await fetch(`/api/orders/track?orderId=${encodeURIComponent(cleanId)}`, {
        cache: 'no-store',
      });
      const data = await res.json();
      if (!res.ok || !data.order) {
        setStatus(null);
        setTrackError(data.error || `Order ${cleanId} not found.`);
      } else {
        const o = data.order;
        setStatus({
          orderId: o.id,
          courier: o.courier || 'Delhivery Express',
          awb: o.trackingNumber || 'DEL-PENDING',
          trackingUrl: o.trackingUrl,
          status: o.status,
          totalAmount: o.totalAmount,
          items: o.items || [],
          steps: o.steps || [],
        });
      }
    } catch {
      setTrackError('Network error looking up order.');
    } finally {
      setTrackingLoading(false);
    }
  };

  const handleTrack = (e) => {
    e.preventDefault();
    fetchOrderById(orderId);
  };

  return (
    <div className="bg-[#FAF6F2] min-h-screen py-6 sm:py-12 pb-24 lg:pb-14">
      <div className="max-w-xl mx-auto px-3.5 space-y-6">
        {/* SECTION 1: YOUR ORDERS LIST (Shown automatically for logged-in customers) */}
        <section className="bg-white border border-gray-200 p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
            <div>
              <h1 className="text-base sm:text-xl font-bold uppercase tracking-[0.08em] text-[#786762]">
                Your Orders
              </h1>
              <p className="text-[11px] text-[#8B7B75] mt-0.5">
                {user
                  ? `Showing orders linked to +91 ${String(user.phone || '').slice(-10)}`
                  : 'Sign in to view all orders placed from your mobile number'}
              </p>
            </div>
            <Package className="w-5 h-5 text-[#FC6295]" />
          </div>

          {!user ? (
            <div className="text-center py-4 space-y-3 bg-[#FFF5F8] border border-[#FC6295]/30 p-4">
              <User className="w-6 h-6 text-[#FC6295] mx-auto" />
              <p className="text-xs text-[#786762]">
                Login to see your order history, live tracking &amp; earned Club Points.
              </p>
              <button
                onClick={() => setIsAuthOpen(true)}
                className="px-6 py-2.5 bg-[#FC6295] hover:bg-[#e14b7d] text-white text-xs font-bold uppercase tracking-wider cursor-pointer transition"
              >
                Login Now
              </button>
            </div>
          ) : loadingOrders ? (
            <p className="py-6 text-center text-xs text-[#8B7B75]">Loading your orders...</p>
          ) : myOrders.length === 0 ? (
            <div className="text-center py-6 space-y-2">
              <p className="text-xs font-medium text-[#786762]">No orders found yet for your number.</p>
              <Link
                href="/collections/all"
                className="inline-block mt-2 px-5 py-2 bg-[#FC6295] text-white text-xs font-semibold uppercase tracking-wider"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {myOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="border border-gray-200 p-3.5 bg-[#FAF6F2]/40 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold font-mono text-[#786762]">{ord.id}</span>
                      <span className="block text-[10.5px] text-[#8B7B75]">{ord.createdAt}</span>
                    </div>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 ${
                        ord.status === 'Confirmed' || ord.status === 'Dispatched'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-[#FFF0F5] text-[#FC6295] border border-[#FC6295]/40'
                      }`}
                    >
                      {ord.status}
                    </span>
                  </div>

                  {ord.items && ord.items.length > 0 && (
                    <div className="flex items-center gap-2.5 pt-1">
                      <img
                        src={ord.items[0]?.image || '/images/landing-banner-silk-sarees.jpg'}
                        alt={ord.items[0]?.name || 'Order Item'}
                        className="w-11 h-14 object-cover flex-shrink-0 bg-gray-100"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-[#786762] truncate">
                          {ord.items[0]?.name}
                          {ord.items.length > 1 ? ` + ${ord.items.length - 1} more` : ''}
                        </p>
                        <p className="text-xs font-semibold text-[#786762] mt-0.5">
                          ₹{Number(ord.totalAmount).toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-gray-200/70">
                    <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#FC6295]">
                      <Sparkles className="w-3 h-3" />
                      +{ord.clubPointsAwarded || 20} Club Points (45d)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setOrderId(ord.id);
                        fetchOrderById(ord.id);
                        document
                          .getElementById('track-by-id-section')
                          ?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="text-xs font-bold text-[#FC6295] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                    >
                      Track Order <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* SECTION 2: TRACK BY ORDER ID (Always below Your Orders) */}
        <section id="track-by-id-section" className="bg-white border border-gray-200 p-5 sm:p-7 shadow-xs">
          <div className="text-center mb-5">
            <div className="w-11 h-11 rounded-full bg-[#FFF0F5] text-[#FC6295] flex items-center justify-center mx-auto mb-2.5">
              <Truck className="w-5 h-5" />
            </div>
            <h2 className="text-base sm:text-xl font-bold text-[#786762] uppercase tracking-[0.08em]">
              Track By Order ID
            </h2>
            <p className="text-xs text-[#8B7B75] mt-1">
              Enter your Mini&apos;s Find Order ID (e.g. MF-12345) for live shipment status.
            </p>
          </div>

          <form onSubmit={handleTrack} className="space-y-3.5">
            <div>
              <label className="text-xs font-semibold text-[#786762] uppercase tracking-wider block mb-1.5">
                Order Number *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. MF-84920"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                className="w-full px-3.5 py-3 border border-gray-200 text-sm outline-none focus:border-[#FC6295] uppercase font-mono text-[#786762]"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[#786762] uppercase tracking-wider block mb-1.5">
                Phone Number or Email (Optional)
              </label>
              <input
                type="text"
                placeholder="Enter 10-digit mobile number or email"
                value={phoneOrEmail}
                onChange={(e) => setPhoneOrEmail(e.target.value)}
                className="w-full px-3.5 py-3 border border-gray-200 text-sm outline-none focus:border-[#FC6295] text-[#786762]"
              />
            </div>

            {trackError && <p className="text-xs font-semibold text-[#FC6295]">{trackError}</p>}

            <button
              type="submit"
              disabled={trackingLoading}
              className="w-full py-3.5 bg-[#FC6295] hover:bg-[#e14b7d] text-white text-xs font-bold uppercase tracking-wider transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>{trackingLoading ? 'Checking Status...' : 'Track Shipment'}</span>
            </button>
          </form>

          {status && (
            <div className="mt-6 pt-5 border-t border-gray-100 space-y-4">
              <div className="p-3.5 bg-[#FFF5F8] border border-[#FC6295]/40 text-xs text-[#786762] space-y-1">
                <div className="flex justify-between items-center font-bold">
                  <span className="font-mono">Order {status.orderId}</span>
                  <span className="text-[#FC6295] uppercase">{status.status}</span>
                </div>
                <p>
                  Courier: <strong>{status.courier}</strong> (AWB: {status.awb})
                </p>
              </div>

              <div className="space-y-3.5 pl-1">
                {status.steps.map((step, idx) => (
                  <div key={idx} className="flex gap-3 items-start">
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
                        step.done ? 'bg-[#FC6295] text-white' : 'bg-gray-200 text-gray-400'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p
                        className={`text-xs font-semibold ${
                          step.done ? 'text-[#786762]' : 'text-gray-400'
                        }`}
                      >
                        {step.label}
                      </p>
                      <p className="text-[11px] text-[#8B7B75]">{step.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      <AccountAuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthChanged={loadMyOrders}
      />
    </div>
  );
}
