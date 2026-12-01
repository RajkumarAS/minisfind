import { NextResponse } from 'next/server';
import { savePendingPaymentRecord } from '@/lib/db';
import {
  calculateClubPointsDiscount,
  calculateCouponDiscount,
  validateCartInventory,
} from '@/lib/storeData';

export const dynamic = 'force-dynamic';

export async function GET() {
  const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '';
  const hasSecret = Boolean(process.env.RAZORPAY_KEY_SECRET);
  return NextResponse.json({
    configured: Boolean(keyId && hasSecret),
    keyId: keyId || null,
    codEnabled: false,
  });
}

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
    const amountPaise = Math.round(finalTotal * 100);

    const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    const snapshot = {
      items: inv.verifiedItems,
      subtotal: inv.subtotal,
      discountAmount: discount + pointsDiscount,
      couponCode: appliedCoupon,
      clubPointsUsed: pointsUsed,
      totalAmount: finalTotal,
      amountPaise,
      customerName: cleanName,
      customerPhone: cleanPhone,
      customerEmail: String(customerEmail || '').trim(),
      shippingAddress: cleanAddress,
      createdAt: Date.now(),
    };

    if (keyId && keySecret) {
      const authHeader = 'Basic ' + Buffer.from(`${keyId}:${keySecret}`).toString('base64');
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: authHeader,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: 'INR',
          receipt: `mf_${Date.now()}`,
          notes: {
            customerName: cleanName,
            customerPhone: cleanPhone,
            couponCode: appliedCoupon || 'NONE',
          },
        }),
      });

      const rzpData = await rzpRes.json();
      if (!rzpRes.ok || !rzpData.id) {
        console.error('Razorpay order API error:', rzpData);
        return NextResponse.json(
          { error: rzpData?.error?.description || 'Could not initiate Razorpay checkout order.' },
          { status: 502 }
        );
      }

      await savePendingPaymentRecord(rzpData.id, snapshot);

      return NextResponse.json({
        success: true,
        mode: 'razorpay',
        keyId,
        razorpayOrderId: rzpData.id,
        amount: amountPaise,
        currency: rzpData.currency || 'INR',
        finalTotal,
        discountAmount: discount,
        customer: {
          name: cleanName,
          contact: phoneDigits.slice(-10),
          email: snapshot.customerEmail,
        },
      });
    }

    const testOrderId = `order_test_${Date.now()}`;
    await savePendingPaymentRecord(testOrderId, { ...snapshot, isTestOrder: true });

    return NextResponse.json({
      success: true,
      mode: 'razorpay_test_unconfigured',
      razorpayOrderId: testOrderId,
      amount: amountPaise,
      currency: 'INR',
      finalTotal,
      discountAmount: discount,
      message:
        'Razorpay keys (RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET) are not configured in .env. Test checkout ready.',
    });
  } catch (err) {
    console.error('Razorpay order route error:', err);
    return NextResponse.json({ error: 'Failed to create payment order' }, { status: 500 });
  }
}
