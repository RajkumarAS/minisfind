'use client';

import React, { useState, useEffect } from 'react';
import {
  Send,
  Radio,
  CheckCircle2,
  AlertCircle,
  Save,
  RefreshCw,
  Sliders,
  ExternalLink,
  MessageCircle,
  Truck,
  Package,
  Clock,
  Sparkles,
  Key,
  Globe,
  Phone,
  Check,
} from 'lucide-react';

export default function WhatsAppWebhookManager({ showToast }) {
  const [config, setConfig] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [testPhone, setTestPhone] = useState('+91 98765 43210');
  const [testEvent, setTestEvent] = useState('order_placed');

  // Load config & orders
  const loadData = async () => {
    setLoading(true);
    try {
      const [resConf, resOrders] = await Promise.all([
        fetch('/api/webhook'),
        fetch('/api/orders'),
      ]);

      if (resConf.ok) {
        const confData = await resConf.json();
        setConfig(confData);
      }
      if (resOrders.ok) {
        const orderData = await resOrders.json();
        setOrders(orderData);
      }
    } catch (err) {
      console.error('Error loading webhook data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Save Config
  const handleSaveConfig = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/webhook', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });

      if (res.ok) {
        showToast?.('WhatsApp webhook settings saved successfully!');
      } else {
        showToast?.('Failed to save webhook settings', true);
      }
    } catch (err) {
      showToast?.('Error saving configuration', true);
    } finally {
      setSaving(false);
    }
  };

  // Test Webhook Trigger
  const handleTestWebhook = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch('/api/webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: testEvent,
          phone: testPhone,
          order: orders[0] || {
            id: 'MF-TEST99',
            customerName: 'Test Recipient',
            customerPhone: testPhone,
            totalAmount: 1499,
            courier: 'Delhivery Express',
            trackingNumber: 'DEL9928172IN',
            items: [{ name: 'Peach Pure Mulmul Anarkali' }],
          },
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setTestResult(data);
        showToast?.('Webhook test dispatched successfully!');
        loadData(); // reload logs
      } else {
        showToast?.(data.error || 'Webhook test failed', true);
      }
    } catch (err) {
      showToast?.('Failed to send test webhook', true);
    } finally {
      setTesting(false);
    }
  };

  // Update order status and trigger fulfillment
  const handleUpdateOrderStatus = async (orderId, newStatus, courier, tracking) => {
    try {
      const res = await fetch('/api/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: orderId,
          status: newStatus,
          courier: courier || 'Delhivery Express',
          trackingNumber: tracking || `DEL${Date.now().toString().slice(-8)}IN`,
        }),
      });

      if (res.ok) {
        showToast?.(`Order ${orderId} updated to "${newStatus}" & WhatsApp trigger fired!`);
        loadData();
      } else {
        showToast?.('Failed to update order status', true);
      }
    } catch (err) {
      showToast?.('Error updating order', true);
    }
  };

  if (loading || !config) {
    return (
      <div className="py-24 text-center">
        <RefreshCw className="w-8 h-8 mx-auto text-brand-accent animate-spin mb-3" />
        <p className="text-sm font-semibold text-gray-500">Connecting to WhatsApp Webhook API...</p>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Top Header */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              WHATSAPP BUSINESS AUTOMATION
            </span>
            <span className="text-xs text-gray-400 font-mono">webhooks enabled</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-950 tracking-tight">
            WhatsApp API Platform & Order Webhooks
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1 max-w-2xl">
            Configure automated WhatsApp notifications triggered when an order is placed, or when an order is marked fulfilled with courier tracking numbers.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadData}
            className="p-3 rounded-2xl border border-gray-200 text-gray-600 hover:text-black hover:bg-gray-50 transition"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={handleSaveConfig}
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-brand-accent hover:bg-brand-accent-hover text-white text-xs font-bold uppercase tracking-wider transition shadow-lg shadow-brand-accent/25 cursor-pointer disabled:opacity-50"
          >
            {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Save Settings</span>
          </button>
        </div>
      </div>

      {/* SECTION 1: API CREDENTIALS & WEBHOOK CONFIG */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-sm space-y-6">
        <div className="border-b border-gray-100 pb-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-gray-900 font-extrabold text-base uppercase tracking-tight">
            <Globe className="w-4 h-4 text-brand-accent" />
            <span>1. WhatsApp API Endpoint & Provider Credentials</span>
          </div>
          <span className="text-xs font-mono text-gray-400">REST JSON Webhook</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Webhook API URL */}
          <div className="space-y-1.5 md:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
              WhatsApp API Platform / Webhook URL
            </label>
            <input
              type="url"
              value={config.whatsappApiUrl || ''}
              onChange={(e) => setConfig({ ...config, whatsappApiUrl: e.target.value })}
              placeholder="e.g. https://api.whatsapp.com/v1/messages or https://wati.io/api/v1/send"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm font-mono text-gray-900 bg-gray-50/50 focus:outline-none focus:border-brand-accent"
            />
            <p className="text-[11px] text-gray-400">
              Supports Meta WhatsApp Cloud API, Wati, Aisensy, Interakt, Twilio, or any custom webhook gateway.
            </p>
          </div>

          {/* API Bearer Token */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
              API Access Key / Bearer Token
            </label>
            <div className="relative">
              <Key className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={config.apiKey || ''}
                onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
                placeholder="wh_live_sec_..."
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm font-mono text-gray-900 bg-gray-50/50 focus:outline-none focus:border-brand-accent"
              />
            </div>
          </div>

          {/* Sender Phone */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
              Registered WhatsApp Business Number
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={config.businessPhone || ''}
                onChange={(e) => setConfig({ ...config, businessPhone: e.target.value })}
                placeholder="+91 93767 87980"
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm font-mono text-gray-900 bg-gray-50/50 focus:outline-none focus:border-brand-accent"
              />
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: AUTOMATION TRIGGERS & MESSAGE TEMPLATES */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Trigger A: Order Placed */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-sm space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <h3 className="font-extrabold text-gray-900 text-sm uppercase tracking-wide">
                  A. Order Placed Trigger
                </h3>
              </div>
              <button
                type="button"
                onClick={() =>
                  setConfig({
                    ...config,
                    orderPlaced: {
                      ...config.orderPlaced,
                      enabled: !config.orderPlaced?.enabled,
                    },
                  })
                }
                className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider transition border ${
                  config.orderPlaced?.enabled
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                    : 'bg-gray-100 text-gray-500 border-gray-300'
                }`}
              >
                {config.orderPlaced?.enabled ? 'Active / Enabled' : 'Disabled'}
              </button>
            </div>

            <p className="text-xs text-gray-500">
              Immediately triggers when a customer places an order on your storefront.
            </p>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                WhatsApp Message Template
              </label>
              <textarea
                rows={4}
                value={config.orderPlaced?.template || ''}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    orderPlaced: {
                      ...config.orderPlaced,
                      template: e.target.value,
                    },
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-gray-900 leading-relaxed font-sans focus:outline-none focus:border-brand-accent"
              />
              <div className="flex flex-wrap gap-1 text-[10px] text-gray-400 font-mono">
                <span className="bg-gray-100 px-1.5 py-0.5 rounded">{'{{customerName}}'}</span>
                <span className="bg-gray-100 px-1.5 py-0.5 rounded">{'{{orderId}}'}</span>
                <span className="bg-gray-100 px-1.5 py-0.5 rounded">{'{{itemCount}}'}</span>
                <span className="bg-gray-100 px-1.5 py-0.5 rounded">{'{{totalAmount}}'}</span>
                <span className="bg-gray-100 px-1.5 py-0.5 rounded">{'{{trackingUrl}}'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Trigger B: Order Fulfilled / Dispatched */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-sm space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-brand-accent" />
                <h3 className="font-extrabold text-gray-900 text-sm uppercase tracking-wide">
                  B. Order Fulfilment Trigger
                </h3>
              </div>
              <button
                type="button"
                onClick={() =>
                  setConfig({
                    ...config,
                    orderFulfilled: {
                      ...config.orderFulfilled,
                      enabled: !config.orderFulfilled?.enabled,
                    },
                  })
                }
                className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider transition border ${
                  config.orderFulfilled?.enabled
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                    : 'bg-gray-100 text-gray-500 border-gray-300'
                }`}
              >
                {config.orderFulfilled?.enabled ? 'Active / Enabled' : 'Disabled'}
              </button>
            </div>

            <p className="text-xs text-gray-500">
              Triggers when order status is updated to "Dispatched" with courier name and AWB tracking number.
            </p>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                WhatsApp Message Template
              </label>
              <textarea
                rows={4}
                value={config.orderFulfilled?.template || ''}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    orderFulfilled: {
                      ...config.orderFulfilled,
                      template: e.target.value,
                    },
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-gray-900 leading-relaxed font-sans focus:outline-none focus:border-brand-accent"
              />
              <div className="flex flex-wrap gap-1 text-[10px] text-gray-400 font-mono">
                <span className="bg-gray-100 px-1.5 py-0.5 rounded">{'{{customerName}}'}</span>
                <span className="bg-gray-100 px-1.5 py-0.5 rounded">{'{{orderId}}'}</span>
                <span className="bg-gray-100 px-1.5 py-0.5 rounded">{'{{courier}}'}</span>
                <span className="bg-gray-100 px-1.5 py-0.5 rounded">{'{{trackingNumber}}'}</span>
                <span className="bg-gray-100 px-1.5 py-0.5 rounded">{'{{trackingUrl}}'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3: TEST WEBHOOK RUNNER */}
      <div className="bg-gradient-to-r from-emerald-50 to-teal-50 p-6 sm:p-8 rounded-3xl border border-emerald-200 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-emerald-950 font-extrabold text-sm uppercase tracking-wide">
          <Send className="w-4 h-4 text-emerald-600" />
          <span>3. Live Webhook Dispatch Tester</span>
        </div>
        <p className="text-xs text-emerald-800">
          Send a real simulated or live payload to your WhatsApp endpoint to verify delivery and message formatting.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
          <input
            type="text"
            value={testPhone}
            onChange={(e) => setTestPhone(e.target.value)}
            placeholder="+91 98765 43210"
            className="w-full sm:w-64 px-3.5 py-2.5 rounded-xl border border-emerald-300 text-xs sm:text-sm font-mono text-gray-900 bg-white focus:outline-none"
          />

          <select
            value={testEvent}
            onChange={(e) => setTestEvent(e.target.value)}
            className="w-full sm:w-auto px-3.5 py-2.5 rounded-xl border border-emerald-300 text-xs font-bold text-gray-800 bg-white"
          >
            <option value="order_placed">Test: Order Placed Notification</option>
            <option value="order_fulfilled">Test: Order Fulfilment Notification</option>
          </select>

          <button
            type="button"
            onClick={handleTestWebhook}
            disabled={testing}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase tracking-wider transition shadow-md disabled:opacity-50 cursor-pointer"
          >
            {testing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>Trigger Test Webhook</span>
          </button>
        </div>

        {testResult && (
          <div className="mt-4 p-4 rounded-xl bg-white border border-emerald-300 text-xs space-y-2 animate-fade-in">
            <div className="flex items-center gap-2 font-bold text-emerald-700">
              <Check className="w-4 h-4" />
              <span>Webhook Triggered Successfully (HTTP {testResult.log?.httpStatus})</span>
            </div>
            <div className="bg-gray-50 p-2.5 rounded-lg font-sans text-gray-700 leading-relaxed border border-gray-100">
              <strong>Message Body:</strong> {testResult.messagePreview}
            </div>
          </div>
        )}
      </div>

      {/* SECTION 4: ORDERS & FULFILLMENT MANAGER */}
      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-extrabold text-gray-900 text-base uppercase tracking-tight">
              4. Orders & Fulfillment Status
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Update an order to "Dispatched" with tracking details to automatically trigger the customer's WhatsApp fulfillment notification.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 font-bold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-6 py-3.5">Order ID</th>
                <th className="px-6 py-3.5">Customer & Phone</th>
                <th className="px-6 py-3.5">Total Amount</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5">Courier & Tracking</th>
                <th className="px-6 py-3.5 text-right">Trigger Fulfillment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.map((ord) => (
                <tr key={ord.id} className="hover:bg-gray-50/60 transition">
                  <td className="px-6 py-4 font-mono font-bold text-gray-900">
                    {ord.id}
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-bold text-gray-900">{ord.customerName}</div>
                    <div className="font-mono text-gray-500 text-[11px]">{ord.customerPhone}</div>
                  </td>
                  <td className="px-6 py-4 font-mono font-bold text-gray-900">
                    ₹{ord.totalAmount}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                        ord.status === 'Dispatched'
                          ? 'bg-blue-100 text-blue-800'
                          : ord.status === 'Delivered'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {ord.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-gray-900 font-medium">{ord.courier}</div>
                    <div className="font-mono text-gray-500 text-[11px]">{ord.trackingNumber}</div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {ord.status !== 'Dispatched' && ord.status !== 'Delivered' ? (
                      <button
                        onClick={() =>
                          handleUpdateOrderStatus(
                            ord.id,
                            'Dispatched',
                            ord.courier || 'Delhivery Express',
                            ord.trackingNumber || `DEL${Date.now().toString().slice(-8)}IN`
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-dark hover:bg-black text-white text-[11px] font-bold uppercase tracking-wider transition shadow-xs cursor-pointer"
                      >
                        <Truck className="w-3.5 h-3.5 text-brand-accent" />
                        <span>Fulfill & WhatsApp</span>
                      </button>
                    ) : (
                      <span className="text-emerald-600 font-bold text-[11px] flex items-center justify-end gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Notified</span>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* SECTION 5: LIVE WEBHOOK LOGS */}
      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-gray-500" />
            <h3 className="font-extrabold text-gray-900 text-sm uppercase tracking-wide">
              5. Live Webhook Dispatch Log (Recent 50 Events)
            </h3>
          </div>
          <span className="text-[11px] font-mono text-gray-400">
            {config.logs?.length || 0} events logged
          </span>
        </div>

        <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
          {config.logs?.map((log) => (
            <div
              key={log.id}
              className="p-3.5 rounded-xl border border-gray-200 bg-gray-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-gray-900">{log.recipient}</span>
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    {log.event}
                  </span>
                  <span className="text-[10px] text-gray-400 font-mono">Order: {log.orderId}</span>
                </div>
                <div className="text-[11px] text-gray-600 line-clamp-1">
                  {log.response || 'Message delivered successfully'}
                </div>
              </div>

              <div className="text-[11px] text-gray-400 font-mono flex items-center gap-2 self-end sm:self-auto">
                <span>HTTP {log.httpStatus}</span>
                <span>•</span>
                <span>{log.timestamp}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
