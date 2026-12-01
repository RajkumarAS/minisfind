import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { deletePendingPaymentRecord, getPendingPaymentRecord } from '@/lib/db';
import { recordVerifiedOrder, validateCartInventory } from '@/lib/storeData';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      testSimulation = false,
    } = body;

    if (!razorpay_order_id) {
      return NextResponse.json({ error: 'Missing razorpay_order_id' }, { status: 400 });
    }

    const pending = await getPendingPaymentRecord(razorpay_order_id);
    if (!pending) {
      return NextResponse.json(
        { error: 'Payment session expired or invalid. Please retry checkout.' },
        { status: 400 }
      );
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    let paymentMethod = 'Razorpay (Prepaid)';
    let paymentIdToSave = razorpay_payment_id || '';

    if (keySecret) {
      if (!razorpay_payment_id || !razorpay_signature) {
        return NextResponse.json(
          { error: 'Missing Razorpay payment signature details.' },
          { status: 400 }
        );
      }

      const generated = crypto
        .createHmac('sha256', keySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

      const sigBuf = Buffer.from(String(razorpay_signature), 'utf8');
      const genBuf = Buffer.from(generated, 'utf8');

      if (sigBuf.length !== genBuf.length || !crypto.timingSafeEqual(sigBuf, genBuf)) {
        return NextResponse.json(
          { error: 'Invalid Razorpay payment signature. Order rejected.' },
          { status: 400 }
        );
      }
    } else if (testSimulation && pending.isTestOrder) {
      paymentMethod = 'Razorpay (Sandbox Test)';
      paymentIdToSave = `pay_test_${Date.now()}`;
    } else {
      return NextResponse.json(
        { error: 'Razorpay is not configured on this server.' },
        { status: 400 }
      );
    }

    const inv = await validateCartInventory(pending.items);
    if (!inv.ok) {
      return NextResponse.json(
        { error: `Stock changed during checkout: ${inv.error}` },
        { status: 409 }
      );
    }

    const order = await recordVerifiedOrder({
      customerName: pending.customerName,
      customerPhone: pending.customerPhone,
      customerEmail: pending.customerEmail,
      shippingAddress: pending.shippingAddress,
      totalAmount: pending.totalAmount,
      discountAmount: pending.discountAmount,
      couponCode: pending.couponCode,
      clubPointsUsed: pending.clubPointsUsed || 0,
      paymentMethod,
      paymentStatus: 'Paid',
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: paymentIdToSave,
      items: inv.verifiedItems,
    });

    await deletePendingPaymentRecord(razorpay_order_id);

    return NextResponse.json({ success: true, order });
  } catch (err) {
    console.error('Razorpay verify route error:', err);
    return NextResponse.json({ error: 'Payment verification failed' }, { status: 500 });
  }
}
