import {
  getCustomersList,
  getProductsList,
  getOrdersList,
  getSettingDoc,
  saveCustomersList,
  saveOrdersList,
  saveProductsList,
  saveSettingDoc,
} from '@/lib/db';

export function normalizeStock(product) {
  if (product.isSoldOut && product.stockQuantity === undefined) return 0;
  if (typeof product.stockQuantity === 'number' && !Number.isNaN(product.stockQuantity)) {
    return Math.max(0, Math.floor(product.stockQuantity));
  }
  return product.isSoldOut ? 0 : 15;
}

/**
 * Validates all cart items against live products stock & prices.
 */
export async function validateCartInventory(cartItems = []) {
  if (!Array.isArray(cartItems) || cartItems.length === 0) {
    return { ok: false, error: 'Your bag is empty.' };
  }

  const products = await getProductsList();
  const verifiedItems = [];
  let subtotal = 0;

  const requestedQtyByProduct = new Map();
  for (const item of cartItems) {
    const pid = item.id;
    const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
    requestedQtyByProduct.set(pid, (requestedQtyByProduct.get(pid) || 0) + qty);
  }

  for (const [pid, totalRequested] of requestedQtyByProduct.entries()) {
    const product = products.find((p) => p.id === pid);
    if (!product) {
      return { ok: false, error: `Product "${pid}" is no longer available.` };
    }
    const available = product.isSoldOut ? 0 : normalizeStock(product);
    if (available <= 0) {
      return { ok: false, error: `"${product.name}" is currently Sold Out.` };
    }
    if (totalRequested > available) {
      return {
        ok: false,
        error: `Only ${available} unit${available === 1 ? '' : 's'} left in stock for "${product.name}".`,
      };
    }
  }

  for (const item of cartItems) {
    const product = products.find((p) => p.id === item.id);
    const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
    const unitPrice = Number(product.price) || 0;
    subtotal += unitPrice * qty;
    verifiedItems.push({
      key: item.key || `${product.id}-${item.size || 'M'}-${item.color || 'Default'}`,
      id: product.id,
      slug: product.slug,
      name: product.name,
      price: unitPrice,
      originalPrice: product.originalPrice,
      image: item.image || product.mainImage,
      category: product.category,
      size: item.size || 'M',
      color: item.color || product.colors?.[0]?.name || 'Standard',
      quantity: qty,
    });
  }

  return { ok: true, verifiedItems, subtotal, products };
}

export function calculateCouponDiscount(couponCode, subtotal) {
  const code = String(couponCode || '').trim().toUpperCase();
  if (!code) return { discount: 0, appliedCoupon: '' };
  if (code === 'MINIS10') return { discount: Math.round(subtotal * 0.1), appliedCoupon: 'MINIS10' };
  if (code === 'FIRST100') return { discount: Math.min(100, subtotal), appliedCoupon: 'FIRST100' };
  if (code === 'LIBAS200') return { discount: Math.min(200, subtotal), appliedCoupon: 'LIBAS200' };
  return { discount: 0, appliedCoupon: '' };
}

export async function deductStockForItems(items = []) {
  const products = await getProductsList();
  const qtyByProduct = new Map();

  for (const item of items) {
    const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
    qtyByProduct.set(item.id, (qtyByProduct.get(item.id) || 0) + qty);
  }

  const updatedProducts = products.map((p) => {
    if (!qtyByProduct.has(p.id)) return p;
    const current = p.isSoldOut ? 0 : normalizeStock(p);
    const nextQty = Math.max(0, current - qtyByProduct.get(p.id));
    return {
      ...p,
      stockQuantity: nextQty,
      isSoldOut: nextQty <= 0,
    };
  });

  await saveProductsList(updatedProducts);
  return updatedProducts;
}

export async function triggerOrderNotification(event, order) {
  const config = await getSettingDoc('webhook_config', 'webhook-config.json');
  if (!config) return;

  const isEnabled =
    event === 'order_placed'
      ? config.orderPlaced?.enabled !== false
      : config.orderFulfilled?.enabled !== false;

  if (!isEnabled) return;

  let messageText = '';
  if (event === 'order_placed') {
    messageText = (config.orderPlaced?.template || '')
      .replace('{{customerName}}', order.customerName)
      .replace('{{orderId}}', order.id)
      .replace('{{itemCount}}', String(order.items?.length || 1))
      .replace('{{totalAmount}}', String(order.totalAmount))
      .replace('{{trackingUrl}}', order.trackingUrl || `https://minisfind.com/track-order?id=${order.id}`);
  } else if (event === 'order_fulfilled') {
    messageText = (config.orderFulfilled?.template || '')
      .replace('{{customerName}}', order.customerName)
      .replace('{{orderId}}', order.id)
      .replace('{{courier}}', order.courier || 'Delhivery Express')
      .replace('{{trackingNumber}}', order.trackingNumber || 'DEL-TRACK')
      .replace('{{trackingUrl}}', order.trackingUrl || `https://minisfind.com/track-order?id=${order.id}`);
  }

  const newLog = {
    id: `log-${Date.now()}`,
    timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
    event,
    recipient: order.customerPhone,
    customer: order.customerName,
    orderId: order.id,
    status: 'delivered',
    httpStatus: 200,
    payload: {
      to: order.customerPhone,
      text: messageText,
    },
    response: `Automated WhatsApp trigger for ${event} fired to ${order.customerPhone}`,
  };

  config.logs = [newLog, ...(config.logs || [])].slice(0, 50);
  await saveSettingDoc('webhook_config', 'webhook-config.json', config);
}

export const CLUB_POINTS_PER_ORDER = 20;
export const CLUB_POINTS_VALIDITY_MS = 45 * 24 * 60 * 60 * 1000;

export function computeActiveClubPoints(customer, nowMs = Date.now()) {
  if (!customer) {
    return { isClubMember: false, balance: 0, nearestExpiryDate: null, ledger: [] };
  }
  const ledger = Array.isArray(customer.clubPointsLog) ? customer.clubPointsLog : [];
  let earnedActive = 0;
  let redeemedTotal = 0;
  let nearestExpiryMs = null;

  for (const entry of ledger) {
    const pts = Math.max(0, Number(entry.points) || 0);
    if (entry.type === 'redeemed') {
      redeemedTotal += pts;
    } else if (entry.type === 'earned') {
      const expMs = entry.expiresAt ? new Date(entry.expiresAt).getTime() : nowMs + CLUB_POINTS_VALIDITY_MS;
      if (expMs > nowMs) {
        earnedActive += pts;
        if (nearestExpiryMs === null || expMs < nearestExpiryMs) {
          nearestExpiryMs = expMs;
        }
      }
    }
  }

  // Fallback for legacy numeric field if ledger not populated yet
  if (ledger.length === 0 && Number(customer.clubPoints) > 0) {
    earnedActive = Number(customer.clubPoints);
  }

  const balance = Math.max(0, earnedActive - redeemedTotal);
  return {
    isClubMember: Boolean(customer.isClubMember || balance > 0 || (Number(customer.ordersCount) || 0) > 0),
    balance,
    nearestExpiryDate: nearestExpiryMs ? new Date(nearestExpiryMs).toISOString().slice(0, 10) : null,
    ledger,
  };
}

async function upsertBuyerCustomer(order, sourceLabel = 'Prepaid Checkout') {
  const cleanPhone = String(order.customerPhone || '').trim();
  if (!cleanPhone) return;

  const customers = await getCustomersList();
  const digits = cleanPhone.replace(/\D/g, '').slice(-10);
  const existingIdx = customers.findIndex(
    (c) => String(c.phone || '').replace(/\D/g, '').slice(-10) === digits
  );

  const now = Date.now();
  const expiresAt = new Date(now + CLUB_POINTS_VALIDITY_MS).toISOString();
  const newLogs = [];
  const usedPts = Math.max(0, Math.floor(Number(order.clubPointsUsed) || 0));
  if (usedPts > 0) {
    newLogs.push({
      id: `pts-red-${now}`,
      type: 'redeemed',
      points: usedPts,
      orderId: order.id,
      note: `Redeemed on Order ${order.id}`,
      createdAt: new Date(now).toISOString(),
    });
  }
  newLogs.push({
    id: `pts-earn-${now}`,
    type: 'earned',
    points: CLUB_POINTS_PER_ORDER,
    orderId: order.id,
    note: `Earned +${CLUB_POINTS_PER_ORDER} Club Points (Valid 45 days)`,
    createdAt: new Date(now).toISOString(),
    expiresAt,
  });

  if (existingIdx >= 0) {
    const prev = customers[existingIdx];
    const mergedLog = [...newLogs, ...(Array.isArray(prev.clubPointsLog) ? prev.clubPointsLog : [])];
    const nextStats = computeActiveClubPoints({ ...prev, isClubMember: true, clubPointsLog: mergedLog }, now);
    customers[existingIdx] = {
      ...prev,
      name: order.customerName || prev.name,
      email: order.customerEmail || prev.email,
      lastActive: 'Just now',
      hasAbandonedCart: false,
      cartItems: [],
      cartTotal: 0,
      status: 'Order Placed',
      ordersCount: (Number(prev.ordersCount) || 0) + 1,
      totalSpent: (Number(prev.totalSpent) || 0) + (Number(order.totalAmount) || 0),
      isClubMember: true,
      clubPoints: nextStats.balance,
      clubPointsLog: mergedLog,
    };
  } else {
    const stats = computeActiveClubPoints({ isClubMember: true, clubPointsLog: newLogs }, now);
    customers.unshift({
      id: `cust-${now}`,
      name: order.customerName,
      phone: cleanPhone,
      email: order.customerEmail || '',
      city: 'India',
      source: sourceLabel,
      status: 'Order Placed',
      ordersCount: 1,
      totalSpent: Number(order.totalAmount) || 0,
      lastActive: 'Just now',
      joinedDate: new Date().toISOString().slice(0, 10),
      hasAbandonedCart: false,
      cartItems: [],
      cartTotal: 0,
      isClubMember: true,
      clubPoints: stats.balance,
      clubPointsLog: newLogs,
    });
  }
  await saveCustomersList(customers);
}

export async function calculateClubPointsDiscount(phone, payableBeforePoints, useClubPoints = false) {
  if (!useClubPoints || !phone) return { pointsUsed: 0, pointsDiscount: 0 };
  const digits = String(phone).replace(/\D/g, '').slice(-10);
  if (digits.length < 10) return { pointsUsed: 0, pointsDiscount: 0 };

  const customers = await getCustomersList();
  const customer = customers.find(
    (c) => String(c.phone || '').replace(/\D/g, '').slice(-10) === digits
  );
  if (!customer) return { pointsUsed: 0, pointsDiscount: 0 };

  const stats = computeActiveClubPoints(customer);
  const maxRedeemable = Math.max(0, Math.floor(payableBeforePoints) - 1);
  const pointsUsed = Math.min(stats.balance, maxRedeemable);
  return { pointsUsed, pointsDiscount: pointsUsed };
}

export async function createPendingUpiOrder({
  customerName,
  customerPhone,
  customerEmail,
  shippingAddress,
  totalAmount,
  discountAmount = 0,
  couponCode = '',
  clubPointsUsed = 0,
  utrNumber = '',
  items = [],
}) {
  const orders = await getOrdersList();
  const trackingNum = `DEL${Math.floor(10000000 + Math.random() * 90000000)}IN`;

  const newOrder = {
    id: `MF-${Math.floor(10000 + Math.random() * 90000)}`,
    customerName: String(customerName || '').trim() || 'Valued Customer',
    customerPhone: String(customerPhone || '').trim(),
    customerEmail: String(customerEmail || '').trim(),
    shippingAddress: String(shippingAddress || '').trim(),
    totalAmount: Number(totalAmount) || 0,
    discountAmount: Number(discountAmount) || 0,
    couponCode: couponCode || '',
    clubPointsUsed: Number(clubPointsUsed) || 0,
    clubPointsAwarded: CLUB_POINTS_PER_ORDER,
    status: 'Pending Verification',
    paymentMethod: 'Direct UPI QR (priyayamini14@okicici)',
    paymentStatus: 'Pending Verification',
    upiId: 'priyayamini14@okicici',
    utrNumber: String(utrNumber || '').trim(),
    courier: 'Delhivery Express',
    trackingNumber: trackingNum,
    trackingUrl: `https://www.delhivery.com/track/package/${trackingNum}`,
    createdAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
    items,
  };

  orders.unshift(newOrder);
  await saveOrdersList(orders);
  return newOrder;
}

export async function confirmPendingUpiOrder(orderId) {
  const orders = await getOrdersList();
  const idx = orders.findIndex((o) => o.id === orderId);
  if (idx === -1) {
    return { ok: false, error: 'Order not found', status: 404 };
  }

  const order = orders[idx];
  if (order.paymentStatus === 'Paid' && order.status !== 'Pending Verification') {
    return { ok: true, order };
  }

  const inv = await validateCartInventory(order.items || []);
  if (!inv.ok) {
    return { ok: false, error: inv.error, status: 409 };
  }

  const updatedOrder = {
    ...order,
    clubPointsAwarded: order.clubPointsAwarded || CLUB_POINTS_PER_ORDER,
    status: 'Confirmed',
    paymentStatus: 'Paid',
    paymentConfirmedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  orders[idx] = updatedOrder;
  await saveOrdersList(orders);
  await deductStockForItems(inv.verifiedItems);
  await upsertBuyerCustomer(updatedOrder, 'Direct UPI QR');
  await triggerOrderNotification('order_placed', updatedOrder);

  return { ok: true, order: updatedOrder };
}

export async function recordVerifiedOrder({
  customerName,
  customerPhone,
  customerEmail,
  shippingAddress,
  totalAmount,
  discountAmount = 0,
  couponCode = '',
  clubPointsUsed = 0,
  paymentMethod = 'Razorpay (Prepaid)',
  paymentStatus = 'Paid',
  razorpayOrderId = '',
  razorpayPaymentId = '',
  items = [],
}) {
  const orders = await getOrdersList();
  const trackingNum = `DEL${Math.floor(10000000 + Math.random() * 90000000)}IN`;

  const newOrder = {
    id: `MF-${Math.floor(10000 + Math.random() * 90000)}`,
    customerName: String(customerName || '').trim() || 'Valued Customer',
    customerPhone: String(customerPhone || '').trim(),
    customerEmail: String(customerEmail || '').trim(),
    shippingAddress: String(shippingAddress || '').trim(),
    totalAmount: Number(totalAmount) || 0,
    discountAmount: Number(discountAmount) || 0,
    couponCode: couponCode || '',
    clubPointsUsed: Number(clubPointsUsed) || 0,
    clubPointsAwarded: CLUB_POINTS_PER_ORDER,
    status: 'Confirmed',
    paymentMethod,
    paymentStatus,
    ...(razorpayOrderId ? { razorpayOrderId } : {}),
    ...(razorpayPaymentId ? { razorpayPaymentId } : {}),
    courier: 'Delhivery Express',
    trackingNumber: trackingNum,
    trackingUrl: `https://www.delhivery.com/track/package/${trackingNum}`,
    createdAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
    items,
  };

  orders.unshift(newOrder);
  await saveOrdersList(orders);

  await deductStockForItems(items);
  await upsertBuyerCustomer(newOrder, 'Razorpay Checkout');
  await triggerOrderNotification('order_placed', newOrder);
  return newOrder;
}
