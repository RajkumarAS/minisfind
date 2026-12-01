import { NextResponse } from 'next/server';
import {
  getCustomersList,
  getOtpRecord,
  removeOtpRecord,
  saveCustomersList,
  setOtpRecord,
} from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    const body = await request.json();
    const action = body.action || 'send';
    const rawPhone = String(body.phone || '').replace(/\D/g, '');
    const phone = rawPhone.length > 10 ? rawPhone.slice(-10) : rawPhone;

    if (phone.length !== 10) {
      return NextResponse.json(
        { error: 'Please enter a valid 10-digit mobile number.' },
        { status: 400 }
      );
    }

    if (action === 'send') {
      const otp = String(Math.floor(1000 + Math.random() * 9000));
      await setOtpRecord(phone, {
        otp,
        name: (body.name || '').trim(),
        expiresAt: Date.now() + 5 * 60 * 1000,
      });

      let smsDispatched = false;
      if (process.env.FAST2SMS_API_KEY) {
        try {
          const smsRes = await fetch('https://www.fast2sms.com/dev/bulkV2', {
            method: 'POST',
            headers: {
              authorization: process.env.FAST2SMS_API_KEY,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              variables_values: otp,
              route: 'otp',
              numbers: phone,
            }),
          });
          smsDispatched = smsRes.ok;
        } catch (smsErr) {
          console.error('Fast2SMS delivery error:', smsErr);
        }
      }

      return NextResponse.json({
        success: true,
        phone,
        smsDispatched,
        testOtp: smsDispatched ? undefined : otp,
        message: smsDispatched
          ? `OTP sent via SMS to +91 ${phone}`
          : `Test Mode: Use OTP ${otp} for +91 ${phone} (add FAST2SMS_API_KEY in env for live SMS)`,
      });
    }

    if (action === 'verify') {
      const code = String(body.otp || '').trim();
      const record = await getOtpRecord(phone);

      if (!record) {
        return NextResponse.json(
          { error: 'OTP expired or not requested. Please resend OTP.' },
          { status: 400 }
        );
      }
      if (Date.now() > record.expiresAt) {
        await removeOtpRecord(phone);
        return NextResponse.json({ error: 'OTP expired. Please request a new code.' }, { status: 400 });
      }
      if (record.otp !== code) {
        return NextResponse.json({ error: 'Invalid OTP code. Please check and try again.' }, { status: 400 });
      }

      await removeOtpRecord(phone);

      const customers = await getCustomersList();
      const formattedPhone = `+91 ${phone}`;
      const existingIdx = customers.findIndex(
        (c) => String(c.phone || '').replace(/\D/g, '').slice(-10) === phone
      );

      let userRecord;
      if (existingIdx >= 0) {
        customers[existingIdx] = {
          ...customers[existingIdx],
          name: body.name?.trim() || record.name || customers[existingIdx].name || "Mini's Find Member",
          lastActive: 'Just now',
          otpVerified: true,
        };
        userRecord = customers[existingIdx];
      } else {
        userRecord = {
          id: `cust-${Date.now()}`,
          name: body.name?.trim() || record.name || "Mini's Find Member",
          phone: formattedPhone,
          email: '',
          city: 'India',
          source: 'Mobile OTP Login',
          status: 'Verified Member',
          ordersCount: 0,
          totalSpent: 0,
          lastActive: 'Just now',
          joinedDate: new Date().toISOString().slice(0, 10),
          otpVerified: true,
        };
        customers.unshift(userRecord);
      }

      await saveCustomersList(customers);

      return NextResponse.json({
        success: true,
        user: {
          id: userRecord.id,
          name: userRecord.name,
          phone: formattedPhone,
          city: userRecord.city || 'India',
          joinedDate: userRecord.joinedDate,
        },
      });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (err) {
    console.error('OTP API error:', err);
    return NextResponse.json({ error: 'Authentication failed' }, { status: 500 });
  }
}
