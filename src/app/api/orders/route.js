import { NextResponse } from 'next/server';
import { isAdminAuthenticated, unauthorizedAdminResponse } from '@/lib/adminAuth';
import { getOrdersList, saveOrdersList } from '@/lib/db';
import { triggerOrderNotification } from '@/lib/storeData';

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
    { error: 'Direct order creation is disabled. Complete payment via Razorpay checkout.' },
    { status: 403 }
  );
}

export async function PUT(request) {
  if (!isAdminAuthenticated()) {
    return unauthorizedAdminResponse();
  }
  try {
    const body = await request.json();
    const orders = await getOrdersList();

    if (!body.id) {
      return NextResponse.json({ error: 'Order ID required' }, { status: 400 });
    }

    const orderIndex = orders.findIndex((o) => o.id === body.id);
    if (orderIndex === -1) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const oldStatus = orders[orderIndex].status;
    const updatedOrder = {
      ...orders[orderIndex],
      ...body,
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
