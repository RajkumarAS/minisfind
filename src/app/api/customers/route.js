import { NextResponse } from 'next/server';
import { isAdminAuthenticated, unauthorizedAdminResponse } from '@/lib/adminAuth';
import { getCustomersList, saveCustomersList } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  if (!isAdminAuthenticated()) {
    return unauthorizedAdminResponse();
  }
  const { searchParams } = new URL(request.url);
  const segment = searchParams.get('segment');
  const all = await getCustomersList();

  if (segment === 'abandoned') {
    return NextResponse.json(all.filter((c) => c.hasAbandonedCart));
  }
  if (segment === 'customers') {
    return NextResponse.json(all.filter((c) => !c.hasAbandonedCart || c.ordersCount > 0));
  }

  return NextResponse.json(all);
}

export async function POST(request) {
  try {
    const body = await request.json();
    const customers = await getCustomersList();

    if (!body.phone) {
      return NextResponse.json({ error: 'Phone number is required' }, { status: 400 });
    }

    const cleanPhone = body.phone.trim();
    const existingIndex = customers.findIndex(
      (c) => String(c.phone || '').replace(/\D/g, '') === cleanPhone.replace(/\D/g, '')
    );

    let customerRecord;
    if (existingIndex >= 0) {
      customers[existingIndex] = {
        ...customers[existingIndex],
        ...body,
        lastActive: 'Just now',
        cartItems: body.cartItems !== undefined ? body.cartItems : customers[existingIndex].cartItems,
        cartTotal: body.cartTotal !== undefined ? body.cartTotal : customers[existingIndex].cartTotal,
        hasAbandonedCart:
          body.hasAbandonedCart !== undefined
            ? body.hasAbandonedCart
            : customers[existingIndex].hasAbandonedCart,
      };
      customerRecord = customers[existingIndex];
    } else {
      customerRecord = {
        id: `cust-${Date.now()}`,
        name: body.name?.trim() || 'Store Visitor',
        phone: cleanPhone,
        email: body.email?.trim() || '',
        city: body.city?.trim() || 'India',
        source: body.source || 'Online Storefront',
        status: body.hasAbandonedCart ? 'Cart Abandoned' : 'New Visitor',
        ordersCount: 0,
        totalSpent: 0,
        lastActive: 'Just now',
        joinedDate: new Date().toISOString().slice(0, 10),
        hasAbandonedCart: Boolean(body.hasAbandonedCart),
        cartItems: body.cartItems || [],
        cartTotal: body.cartTotal || 0,
      };
      customers.unshift(customerRecord);
    }

    await saveCustomersList(customers);
    return NextResponse.json({ success: true, customer: customerRecord });
  } catch (error) {
    console.error('Error saving customer lead:', error);
    return NextResponse.json({ error: 'Failed to save customer' }, { status: 500 });
  }
}

export async function DELETE(request) {
  if (!isAdminAuthenticated()) {
    return unauthorizedAdminResponse();
  }
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    const customers = await getCustomersList();
    const updated = customers.filter((c) => c.id !== id);
    await saveCustomersList(updated);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting customer:', error);
    return NextResponse.json({ error: 'Failed to delete customer' }, { status: 500 });
  }
}
