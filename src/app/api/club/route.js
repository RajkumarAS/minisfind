import { NextResponse } from 'next/server';
import { getCustomersList, saveCustomersList } from '@/lib/db';
import { computeActiveClubPoints } from '@/lib/storeData';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const phoneDigits = String(searchParams.get('phone') || '').replace(/\D/g, '').slice(-10);
    if (phoneDigits.length !== 10) {
      return NextResponse.json({ isClubMember: false, balance: 0, nearestExpiryDate: null, ledger: [] });
    }

    const customers = await getCustomersList();
    const customer = customers.find(
      (c) => String(c.phone || '').replace(/\D/g, '').slice(-10) === phoneDigits
    );
    const stats = computeActiveClubPoints(customer);
    return NextResponse.json(stats);
  } catch (err) {
    console.error('Club GET error:', err);
    return NextResponse.json({ error: 'Failed to load Club status' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const phoneDigits = String(body.phone || '').replace(/\D/g, '').slice(-10);
    if (phoneDigits.length !== 10) {
      return NextResponse.json({ error: 'Please sign in with a valid 10-digit mobile number to join MinisFind Club.' }, { status: 400 });
    }

    const customers = await getCustomersList();
    const idx = customers.findIndex(
      (c) => String(c.phone || '').replace(/\D/g, '').slice(-10) === phoneDigits
    );

    if (idx >= 0) {
      customers[idx] = {
        ...customers[idx],
        name: body.name?.trim() || customers[idx].name,
        isClubMember: true,
        clubJoinedAt: customers[idx].clubJoinedAt || new Date().toISOString().slice(0, 10),
        lastActive: 'Just now',
      };
    } else {
      customers.unshift({
        id: `cust-${Date.now()}`,
        name: body.name?.trim() || 'Club Member',
        phone: `+91 ${phoneDigits}`,
        email: '',
        city: 'India',
        source: 'MinisFind Club',
        status: 'Club Member',
        ordersCount: 0,
        totalSpent: 0,
        lastActive: 'Just now',
        joinedDate: new Date().toISOString().slice(0, 10),
        clubJoinedAt: new Date().toISOString().slice(0, 10),
        isClubMember: true,
        clubPoints: 0,
        clubPointsLog: [],
        hasAbandonedCart: false,
        cartItems: [],
        cartTotal: 0,
      });
    }

    await saveCustomersList(customers);
    const updatedCustomer = customers.find(
      (c) => String(c.phone || '').replace(/\D/g, '').slice(-10) === phoneDigits
    );
    return NextResponse.json({ success: true, ...computeActiveClubPoints(updatedCustomer) });
  } catch (err) {
    console.error('Club POST error:', err);
    return NextResponse.json({ error: 'Failed to join MinisFind Club' }, { status: 500 });
  }
}
