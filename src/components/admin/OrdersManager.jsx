'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ShoppingBag,
  Search,
  RefreshCw,
  CheckCircle2,
  Truck,
  Clock,
  CreditCard,
  ExternalLink,
  MapPin,
} from 'lucide-react';

const STATUS_OPTIONS = ['Confirmed', 'Packed', 'Dispatched', 'Delivered', 'Cancelled'];

export default function OrdersManager({ showToast }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/orders');
      if (res.ok) {
        const data = await res.json();
        setOrders(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (order, nextStatus) => {
    try {
      const res = await fetch('/api/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: order.id, status: nextStatus }),
      });
      if (res.ok) {
        setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status: nextStatus } : o)));
        showToast?.(
          nextStatus === 'Dispatched'
            ? `Order ${order.id} marked Dispatched & WhatsApp tracking notified!`
            : `Order ${order.id} updated to ${nextStatus}`
        );
      } else {
        showToast?.('Failed to update order status', true);
      }
    } catch {
      showToast?.('Network error updating order', true);
    }
  };

  const stats = useMemo(() => {
    const total = orders.length;
    const revenue = orders.reduce((acc, o) => acc + (Number(o.totalAmount) || 0), 0);
    const pendingDispatch = orders.filter((o) => o.status === 'Confirmed' || o.status === 'Packed').length;
    const dispatched = orders.filter((o) => o.status === 'Dispatched' || o.status === 'Delivered').length;
    return { total, revenue, pendingDispatch, dispatched };
  }, [orders]);

  const filtered = orders.filter((o) => {
    const q = search.toLowerCase();
    const matchesSearch =
      (o.id || '').toLowerCase().includes(q) ||
      (o.customerName || '').toLowerCase().includes(q) ||
      (o.customerPhone || '').toLowerCase().includes(q) ||
      (o.razorpayPaymentId || '').toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#303030]">Orders</h1>
          <p className="text-xs text-[#616161]">
            Manage Razorpay prepaid orders, dispatch status, and Delhivery tracking notifications.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchOrders}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#E3E3E3] text-xs font-semibold text-[#303030] hover:bg-[#FAFAFA] cursor-pointer shadow-2xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Orders</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white p-4 rounded-xl border border-[#E3E3E3] shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-[#616161]">
            <span>Total Orders</span>
            <ShoppingBag className="w-4 h-4 text-[#303030]" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#303030] mt-1">{stats.total}</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#E3E3E3] shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-[#616161]">
            <span>Total Revenue</span>
            <CreditCard className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#303030] mt-1">
            ₹{stats.revenue.toLocaleString('en-IN')}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#E3E3E3] shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-[#616161]">
            <span>To Fulfill</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#303030] mt-1">{stats.pendingDispatch}</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#E3E3E3] shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-[#616161]">
            <span>Dispatched / Delivered</span>
            <Truck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#303030] mt-1">{stats.dispatched}</div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-xl border border-[#E3E3E3] shadow-2xs overflow-hidden">
        <div className="p-3.5 border-b border-[#E3E3E3] flex flex-col sm:flex-row gap-3 justify-between items-center">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Order ID, name, phone, Razorpay ID..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-[#D4D4D4] text-xs outline-none focus:border-[#303030] bg-white"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-[#D4D4D4] bg-white text-[#303030] outline-none"
          >
            <option value="all">All Statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F7F7F7] border-b border-[#E3E3E3] text-[#616161] font-semibold">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer &amp; Address</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Fulfillment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEFEF]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-gray-400">
                    {loading ? 'Loading orders...' : 'No orders found.'}
                  </td>
                </tr>
              ) : (
                filtered.map((o) => (
                  <tr key={o.id} className="hover:bg-[#FAFAFA]">
                    <td className="px-4 py-3 align-top">
                      <div className="font-bold font-mono text-[#303030]">{o.id}</div>
                      <div className="text-[10px] text-[#616161] font-mono mt-0.5">{o.createdAt}</div>
                      {o.trackingNumber && (
                        <a
                          href={o.trackingUrl || '#'}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[10px] text-blue-700 hover:underline font-mono mt-1"
                        >
                          <span>{o.trackingNumber}</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      )}
                    </td>

                    <td className="px-4 py-3 align-top max-w-[240px]">
                      <div className="font-bold text-[#303030]">{o.customerName}</div>
                      <div className="text-[11px] font-mono text-[#616161]">{o.customerPhone}</div>
                      <div className="text-[10.5px] text-[#616161] mt-1 flex items-start gap-1">
                        <MapPin className="w-3 h-3 flex-shrink-0 mt-0.5 text-gray-400" />
                        <span className="line-clamp-2">{o.shippingAddress}</span>
                      </div>
                    </td>

                    <td className="px-4 py-3 align-top">
                      {Array.isArray(o.items) && o.items.length > 0 ? (
                        <div className="space-y-1 max-w-[220px]">
                          {o.items.map((it, idx) => (
                            <div key={idx} className="text-[11px] text-[#303030] truncate">
                              <strong>{it.quantity || 1}×</strong> {it.name}{' '}
                              <span className="text-[#616161]">({it.size || 'Std'})</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="text-gray-400">1 item</span>
                      )}
                    </td>

                    <td className="px-4 py-3 align-top">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{o.paymentStatus || 'Paid'}</span>
                      </span>
                      <div className="text-[10px] text-[#616161] mt-1">{o.paymentMethod}</div>
                      {o.razorpayPaymentId && (
                        <div className="text-[9.5px] font-mono text-gray-400 truncate max-w-[130px]">
                          {o.razorpayPaymentId}
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-3 align-top font-mono font-bold text-[#303030]">
                      ₹{o.totalAmount}
                    </td>

                    <td className="px-4 py-3 align-top">
                      <select
                        value={o.status || 'Confirmed'}
                        onChange={(e) => handleStatusChange(o, e.target.value)}
                        className="px-2.5 py-1 rounded-lg border border-[#D4D4D4] text-[11px] font-bold bg-white text-[#303030] outline-none cursor-pointer"
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
