'use client';

import React, { useState, useEffect } from 'react';
import {
  Users,
  ShoppingBag,
  Phone,
  Mail,
  MapPin,
  Clock,
  Sparkles,
  ExternalLink,
  MessageCircle,
  Download,
  Trash2,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertCircle,
  Tag,
  DollarSign,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export default function CustomerManager({ showToast }) {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [segment, setSegment] = useState('all'); // 'all' | 'abandoned' | 'buyers'
  const [expandedId, setExpandedId] = useState(null);
  const [promoModalCustomer, setPromoModalCustomer] = useState(null);
  const [promoCoupon, setPromoCoupon] = useState('LIBAS200');
  const [promoDiscount, setPromoDiscount] = useState('200');

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/customers');
      if (res.ok) {
        const data = await res.json();
        setCustomers(data);
      }
    } catch (err) {
      console.error('Error fetching customers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete customer profile "${name}"?`)) return;
    try {
      const res = await fetch(`/api/customers?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        showToast?.('Customer lead deleted');
        setCustomers((prev) => prev.filter((c) => c.id !== id));
      }
    } catch (err) {
      showToast?.('Error deleting customer', true);
    }
  };

  // Metrics calculation
  const totalLeads = customers.length;
  const abandonedCount = customers.filter((c) => c.hasAbandonedCart).length;
  const abandonedValue = customers.reduce(
    (acc, c) => acc + (c.hasAbandonedCart ? c.cartTotal || 0 : 0),
    0
  );
  const buyerCount = customers.filter((c) => c.ordersCount > 0).length;
  const otpCount = customers.filter((c) => c.otpVerified).length;

  const filteredCustomers = customers.filter((c) => {
    const matchesSearch =
      (c.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (c.phone || '').includes(search) ||
      (c.email || '').toLowerCase().includes(search.toLowerCase()) ||
      (c.city || '').toLowerCase().includes(search.toLowerCase());

    const matchesSegment =
      segment === 'all' ||
      (segment === 'abandoned' && c.hasAbandonedCart) ||
      (segment === 'buyers' && c.ordersCount > 0) ||
      (segment === 'otp' && c.otpVerified);

    return matchesSearch && matchesSegment;
  });

  // Export to CSV
  const handleExportCSV = () => {
    const headers = ['Name', 'Phone', 'Email', 'City', 'Status', 'Cart Total', 'Orders', 'Total Spent'];
    const rows = filteredCustomers.map((c) => [
      `"${c.name}"`,
      `"${c.phone}"`,
      `"${c.email}"`,
      `"${c.city}"`,
      `"${c.status}"`,
      c.cartTotal || 0,
      c.ordersCount || 0,
      c.totalSpent || 0,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `minisfind_customer_leads_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast?.('Customer data exported to CSV');
  };

  // Generate WhatsApp Direct Link
  const getWhatsAppLink = (cust) => {
    const cleanPhone = cust.phone.replace(/\D/g, '');
    let text = '';
    if (cust.hasAbandonedCart && cust.cartItems?.length > 0) {
      const itemsList = cust.cartItems.map((i) => i.name).join(', ');
      text = `Hello ${cust.name}! 🌸 We noticed you left "${itemsList}" in your Minisfind bag. Complete your order today and use special code ${promoCoupon} for flat ₹${promoDiscount} OFF! 👉 https://minisfind.com`;
    } else {
      text = `Hello ${cust.name}! 💫 Special festive offer from Minisfind Ethnicwear: Enjoy flat ₹${promoDiscount} OFF on your next order with coupon code ${promoCoupon}! 👉 https://minisfind.com`;
    }
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              CRM & LEAD TRACKER
            </span>
            <span className="text-xs text-gray-400 font-mono">live synced</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-950 tracking-tight">
            Customer Directory & Abandoned Cart Leads
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1 max-w-2xl">
            Track registered customers, visitors who provided their phone numbers, and potential buyers who left products in their carts for promotional WhatsApp recovery updates.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchCustomers}
            className="p-3 rounded-2xl border border-gray-200 text-gray-600 hover:text-black hover:bg-gray-50 transition"
            title="Refresh list"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-100 transition"
          >
            <Download className="w-4 h-4 text-gray-500" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* 4 Metric Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-xs font-bold uppercase tracking-wider">Total Leads</span>
            <Users className="w-4 h-4 text-brand-dark" />
          </div>
          <div className="text-2xl font-extrabold text-gray-950 font-mono">{totalLeads}</div>
          <div className="text-[11px] text-gray-500">Collected phone numbers</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-amber-200 shadow-sm space-y-1 bg-amber-50/20">
          <div className="flex items-center justify-between text-amber-700">
            <span className="text-xs font-bold uppercase tracking-wider">Cart Abandoners</span>
            <ShoppingBag className="w-4 h-4" />
          </div>
          <div className="text-2xl font-extrabold text-amber-900 font-mono">{abandonedCount}</div>
          <div className="text-[11px] text-amber-600 font-medium">Ready for WhatsApp recovery</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-rose-200 shadow-sm space-y-1 bg-rose-50/20">
          <div className="flex items-center justify-between text-rose-700">
            <span className="text-xs font-bold uppercase tracking-wider">Cart Pipeline Value</span>
            <DollarSign className="w-4 h-4" />
          </div>
          <div className="text-2xl font-extrabold text-rose-950 font-mono">₹{abandonedValue.toLocaleString('en-IN')}</div>
          <div className="text-[11px] text-rose-600">Pending in customer bags</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-emerald-200 shadow-sm space-y-1 bg-emerald-50/20">
          <div className="flex items-center justify-between text-emerald-700">
            <span className="text-xs font-bold uppercase tracking-wider">Paying Customers</span>
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-950 font-mono">{buyerCount}</div>
          <div className="text-[11px] text-emerald-600">Completed 1+ orders</div>
        </div>
      </div>

      {/* Segment Selector & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Segments */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          <button
            onClick={() => setSegment('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
              segment === 'all'
                ? 'bg-brand-dark text-white shadow-xs'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            All Contacts ({totalLeads})
          </button>
          <button
            onClick={() => setSegment('abandoned')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition flex items-center gap-1.5 ${
              segment === 'abandoned'
                ? 'bg-amber-500 text-white shadow-xs'
                : 'text-amber-700 hover:bg-amber-50'
            }`}
          >
            <span>Cart Abandoners</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20 font-mono">
              {abandonedCount}
            </span>
          </button>
          <button
            onClick={() => setSegment('buyers')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
              segment === 'buyers'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-emerald-700 hover:bg-emerald-50'
            }`}
          >
            Paying Buyers ({buyerCount})
          </button>
          <button
            onClick={() => setSegment('otp')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
              segment === 'otp'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-indigo-700 hover:bg-indigo-50'
            }`}
          >
            OTP Verified ({otpCount})
          </button>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, city..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-brand-accent bg-gray-50/50"
          />
        </div>
      </div>

      {/* Leads Table */}
      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50/70 border-b border-gray-200 text-gray-500 uppercase tracking-wider text-[11px] font-bold">
              <tr>
                <th className="px-6 py-4">Customer / Visitor</th>
                <th className="px-6 py-4">Phone & City</th>
                <th className="px-6 py-4">Status & Segment</th>
                <th className="px-6 py-4">Cart Products</th>
                <th className="px-6 py-4">Orders / Spent</th>
                <th className="px-6 py-4 text-right">WhatsApp Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-400">
                    <RefreshCw className="w-6 h-6 mx-auto animate-spin mb-2 text-brand-accent" />
                    <span>Loading customer and cart leads...</span>
                  </td>
                </tr>
              ) : filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-400">
                    No customers found matching the search criteria.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((cust) => {
                  const isExpanded = expandedId === cust.id;
                  return (
                    <React.Fragment key={cust.id}>
                      <tr className="hover:bg-gray-50/60 transition group">
                        {/* Name & Email */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-brand-accent/10 text-brand-accent font-bold text-xs flex items-center justify-center uppercase flex-shrink-0">
                              {cust.name.charAt(0)}
                            </div>
                            <div>
                              <div className="font-extrabold text-gray-900 text-xs sm:text-sm flex items-center gap-1.5 flex-wrap">
                                <span>{cust.name}</span>
                                {cust.otpVerified && (
                                  <span className="px-1.5 py-0.5 rounded bg-indigo-50 border border-indigo-200 text-indigo-700 text-[9px] font-bold uppercase">
                                    OTP Verified
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-gray-400 font-normal">
                                {cust.email || 'No email provided'}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Phone & City */}
                        <td className="px-6 py-4">
                          <div className="space-y-0.5">
                            <div className="font-mono font-bold text-gray-900 flex items-center gap-1.5">
                              <Phone className="w-3 h-3 text-emerald-600 flex-shrink-0" />
                              <span>{cust.phone}</span>
                            </div>
                            <div className="text-[11px] text-gray-500 flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-gray-400 flex-shrink-0" />
                              <span>{cust.city}</span>
                            </div>
                          </div>
                        </td>

                        {/* Status */}
                        <td className="px-6 py-4">
                          {cust.hasAbandonedCart ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-amber-100 text-amber-900">
                              <ShoppingBag className="w-3 h-3 text-amber-600" />
                              <span>Items In Cart</span>
                            </span>
                          ) : cust.ordersCount > 1 ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-emerald-100 text-emerald-800">
                              <Sparkles className="w-3 h-3 text-emerald-600" />
                              <span>VIP Repeat Buyer</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-gray-100 text-gray-700">
                              <span>Registered Visitor</span>
                            </span>
                          )}
                          <div className="text-[10px] text-gray-400 mt-1">
                            Active {cust.lastActive}
                          </div>
                        </td>

                        {/* Cart Summary */}
                        <td className="px-6 py-4">
                          {cust.hasAbandonedCart && cust.cartItems?.length > 0 ? (
                            <div>
                              <button
                                onClick={() => setExpandedId(isExpanded ? null : cust.id)}
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 hover:text-black cursor-pointer"
                              >
                                <span>{cust.cartItems.length} product(s) (₹{cust.cartTotal})</span>
                                {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                              </button>
                              <div className="text-[11px] text-gray-400 line-clamp-1">
                                {cust.cartItems.map((i) => i.name).join(', ')}
                              </div>
                            </div>
                          ) : (
                            <span className="text-gray-400 italic">Empty Bag</span>
                          )}
                        </td>

                        {/* Orders & Total Spent */}
                        <td className="px-6 py-4 font-mono">
                          <div className="font-bold text-gray-900">
                            {cust.ordersCount} order{cust.ordersCount === 1 ? '' : 's'}
                          </div>
                          <div className="text-[11px] text-gray-500">₹{cust.totalSpent}</div>
                        </td>

                        {/* WhatsApp Action Buttons */}
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <a
                              href={getWhatsAppLink(cust)}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold uppercase tracking-wider transition shadow-sm"
                              title="Chat or send recovery offer via WhatsApp"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>Send WhatsApp</span>
                            </a>

                            <button
                              onClick={() => handleDelete(cust.id, cust.name)}
                              className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                              title="Delete Lead"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Expanded View for Abandoned Cart Items */}
                      {isExpanded && cust.cartItems?.length > 0 && (
                        <tr className="bg-amber-50/40 border-b border-amber-100">
                          <td colSpan={6} className="px-6 py-4">
                            <div className="space-y-3">
                              <div className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-2">
                                <ShoppingBag className="w-4 h-4 text-amber-600" />
                                <span>Products Left In Cart by {cust.name}:</span>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                {cust.cartItems.map((item, idx) => (
                                  <div
                                    key={idx}
                                    className="bg-white p-3 rounded-xl border border-amber-200 flex items-center gap-3 shadow-xs"
                                  >
                                    <img
                                      src={item.image}
                                      alt={item.name}
                                      className="w-12 h-16 object-cover rounded-lg bg-gray-100 flex-shrink-0"
                                    />
                                    <div className="flex-1 min-w-0">
                                      <div className="font-bold text-gray-900 text-xs truncate">
                                        {item.name}
                                      </div>
                                      <div className="text-[11px] text-gray-500 font-mono mt-0.5">
                                        Size: {item.size} • Qty: {item.quantity}
                                      </div>
                                      <div className="text-xs font-mono font-bold text-brand-dark mt-1">
                                        ₹{item.price}
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
