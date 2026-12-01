import { NextResponse } from 'next/server';
import { getOrdersList } from '@/lib/db';

export const dynamic = 'force-dynamic';

function buildSteps(order) {
  const s = String(order.status || '').toLowerCase();
  const isConfirmed = s !== 'pending verification' && s !== 'cancelled';
  const isDispatched = s === 'dispatched' || s === 'shipped' || s === 'delivered' || s === 'fulfilled';
  const isDelivered = s === 'delivered' || s === 'fulfilled';

  return [
    {
      label: order.status === 'Pending Verification' ? 'Payment Under Verification' : 'Order Confirmed',
      date: order.createdAt || 'Placed',
      done: true,
    },
    {
      label: 'Packed & Quality Checked',
      date: isConfirmed ? 'Ready / Processed' : 'Pending confirmation',
      done: isConfirmed,
    },
    {
      label: `Dispatched via ${order.courier || 'Delhivery Express'}`,
      date: isDispatched ? order.trackingNumber || 'In Transit' : 'Awaiting dispatch',
      done: isDispatched,
    },
    {
      label: 'Delivered',
      date: isDelivered ? 'Completed' : 'Estimated 2–4 business days',
      done: isDelivered,
    },
  ];
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const phoneDigits = String(searchParams.get('phone') || '').replace(/\D/g, '').slice(-10);
    const orderId = String(searchParams.get('orderId') || '').trim().toUpperCase();
    const orders = await getOrdersList();

    if (orderId) {
      const found = orders.find((o) => String(o.id || '').toUpperCase() === orderId);
      if (!found) {
        return NextResponse.json({ error: `Order ${orderId} not found.` }, { status: 404 });
      }
      return NextResponse.json({
        order: {
          id: found.id,
          status: found.status,
          paymentStatus: found.paymentStatus,
          totalAmount: found.totalAmount,
          createdAt: found.createdAt,
          courier: found.courier || 'Delhivery Express',
          trackingNumber: found.trackingNumber || 'DEL-TRACK',
          trackingUrl: found.trackingUrl,
          clubPointsAwarded: found.clubPointsAwarded || 20,
          items: found.items || [],
          steps: buildSteps(found),
        },
      });
    }

    if (phoneDigits.length === 10) {
      const matching = orders
        .filter((o) => String(o.customerPhone || '').replace(/\D/g, '').slice(-10) === phoneDigits)
        .map((o) => ({
          id: o.id,
          status: o.status,
          paymentStatus: o.paymentStatus,
          totalAmount: o.totalAmount,
          createdAt: o.createdAt,
          courier: o.courier || 'Delhivery Express',
          trackingNumber: o.trackingNumber || '',
          trackingUrl: o.trackingUrl || '',
          clubPointsAwarded: o.clubPointsAwarded || 20,
          items: o.items || [],
          steps: buildSteps(o),
        }));
      return NextResponse.json({ orders: matching });
    }

    return NextResponse.json({ orders: [] });
  } catch (err) {
    console.error('Orders track GET error:', err);
    return NextResponse.json({ error: 'Failed to load orders' }, { status: 500 });
  }
}
