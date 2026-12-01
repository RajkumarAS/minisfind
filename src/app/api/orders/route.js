import { NextResponse } from 'next/server';
import { isAdminAuthenticated, unauthorizedAdminResponse } from '@/lib/adminAuth';
import { getOrdersList, saveOrdersList } from '@/lib/db';
import { confirmPendingUpiOrder, triggerOrderNotification } from '@/lib/storeData';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!isAdminAuthenticated()) {
    return unauthorizedAdminResponse();
  }
  const orders = await getOrdersList();
  return NextResponse.json(orders);
}

export async function POST() {
  return NextResponse.json(
    { error: 'Direct order creation is disabled. Complete payment via UPI QR or Razorpay checkout.' },
    { status: 403 }
  );
}

export async function PUT(request) {
  if (!isAdminAuthenticated()) {
    return unauthorizedAdminResponse();
  }
  try {
    const body = await request.json();
    if (!body.id) {
      return NextResponse.json({ error: 'Order ID required' }, { status: 400 });
    }

    if (body.action === 'confirm_upi_payment') {
      const result = await confirmPendingUpiOrder(body.id);
      if (!result.ok) {
        return NextResponse.json({ error: result.error }, { status: result.status || 400 });
      }
      return NextResponse.json({ success: true, order: result.order });
    }

    const orders = await getOrdersList();
    const orderIndex = orders.findIndex((o) => o.id === body.id);
    if (orderIndex === -1) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    if (body.action === 'reject_upi_payment') {
      orders[orderIndex] = {
        ...orders[orderIndex],
        status: 'Cancelled',
        paymentStatus: 'Rejected',
        updatedAt: new Date().toISOString(),
      };
      await saveOrdersList(orders);
      return NextResponse.json({ success: true, order: orders[orderIndex] });
    }

    const oldStatus = orders[orderIndex].status;
    const { action, ...rest } = body;
    const updatedOrder = {
      ...orders[orderIndex],
      ...rest,
      updatedAt: new Date().toISOString(),
    };

    orders[orderIndex] = updatedOrder;
    await saveOrdersList(orders);

    if (body.status === 'Dispatched' || (oldStatus !== 'Dispatched' && body.status === 'Dispatched')) {
      await triggerOrderNotification('order_fulfilled', updatedOrder);
    }

    return NextResponse.json({ success: true, order: updatedOrder });
  } catch (error) {
    console.error('Error updating order:', error);
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
  }
}
