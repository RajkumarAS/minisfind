import { NextResponse } from 'next/server';
import { getOrdersList } from '@/lib/db';
import {
  calculateClubPointsDiscount,
  calculateCouponDiscount,
  createPendingUpiOrder,
  validateCartInventory,
} from '@/lib/storeData';

export const dynamic = 'force-dynamic';

// Customer polls live confirmation status of their submitted UPI QR order
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const orderId = String(searchParams.get('orderId') || '').trim();
    if (!orderId) {
      return NextResponse.json({ error: 'orderId is required' }, { status: 400 });
    }

    const orders = await getOrdersList();
    const order = orders.find((o) => o.id === orderId);
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const isConfirmed = order.paymentStatus === 'Paid' || order.status === 'Confirmed';
    const isRejected = order.paymentStatus === 'Rejected' || order.status === 'Cancelled';

    return NextResponse.json({
      orderId: order.id,
      status: order.status,
      paymentStatus: order.paymentStatus,
      confirmed: isConfirmed,
      rejected: isRejected,
      order: isConfirmed ? order : null,
    });
  } catch (err) {
    console.error('UPI QR status GET error:', err);
    return NextResponse.json({ error: 'Failed to check status' }, { status: 500 });
  }
}

// Customer submits "I have paid via Direct UPI QR" for owner confirmation
export async function POST(request) {
  try {
    const body = await request.json();
    const {
      items = [],
      couponCode = '',
      customerName = '',
      customerPhone = '',
      customerEmail = '',
      shippingAddress = '',
      utrNumber = '',
    } = body;

    const cleanName = String(customerName || '').trim();
    const cleanPhone = String(customerPhone || '').trim();
    const phoneDigits = cleanPhone.replace(/\D/g, '');
    const cleanAddress = String(shippingAddress || '').trim();

    if (!cleanName || phoneDigits.length < 10) {
      return NextResponse.json(
        { error: 'Please enter your full name and a valid 10-digit mobile number.' },
        { status: 400 }
      );
    }

    if (cleanAddress.length < 10) {
      return NextResponse.json(
        { error: 'Please enter your complete delivery address with pincode.' },
        { status: 400 }
      );
    }

    const inv = await validateCartInventory(items);
    if (!inv.ok) {
      return NextResponse.json({ error: inv.error }, { status: 400 });
    }

    const { discount, appliedCoupon } = calculateCouponDiscount(couponCode, inv.subtotal);
    const afterCoupon = Math.max(1, inv.subtotal - discount);
    const { pointsUsed, pointsDiscount } = await calculateClubPointsDiscount(
      cleanPhone,
      afterCoupon,
      Boolean(body.useClubPoints)
    );
    const finalTotal = Math.max(1, afterCoupon - pointsDiscount);

    const newOrder = await createPendingUpiOrder({
      customerName: cleanName,
      customerPhone: cleanPhone,
      customerEmail: String(customerEmail || '').trim(),
      shippingAddress: cleanAddress,
      totalAmount: finalTotal,
      discountAmount: discount + pointsDiscount,
      couponCode: appliedCoupon,
      clubPointsUsed: pointsUsed,
      utrNumber: String(utrNumber || '').trim(),
      items: inv.verifiedItems,
    });

    return NextResponse.json({
      success: true,
      orderId: newOrder.id,
      totalAmount: finalTotal,
      paymentStatus: newOrder.paymentStatus,
    });
  } catch (err) {
    console.error('UPI QR POST error:', err);
    return NextResponse.json({ error: 'Failed to submit payment confirmation' }, { status: 500 });
  }
}
