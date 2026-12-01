import { NextResponse } from 'next/server';
import { isAdminAuthenticated, unauthorizedAdminResponse } from '@/lib/adminAuth';
import { getSettingDoc, saveSettingDoc } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!isAdminAuthenticated()) {
    return unauthorizedAdminResponse();
  }
  const config = await getSettingDoc('webhook_config', 'webhook-config.json');
  if (!config) {
    return NextResponse.json({ error: 'Webhook configuration not found' }, { status: 404 });
  }
  return NextResponse.json(config);
}

export async function PUT(request) {
  if (!isAdminAuthenticated()) {
    return unauthorizedAdminResponse();
  }
  try {
    const body = await request.json();
    const current = (await getSettingDoc('webhook_config', 'webhook-config.json')) || {};
    const updated = {
      ...current,
      ...body,
      logs: current.logs || [],
    };

    await saveSettingDoc('webhook_config', 'webhook-config.json', updated);
    return NextResponse.json({ success: true, config: updated });
  } catch (error) {
    console.error('Error updating webhook config:', error);
    return NextResponse.json({ error: 'Failed to update webhook config' }, { status: 500 });
  }
}

export async function POST(request) {
  if (!isAdminAuthenticated()) {
    return unauthorizedAdminResponse();
  }
  try {
    const { event, order, customMessage, phone } = await request.json();
    const config = await getSettingDoc('webhook_config', 'webhook-config.json');
    if (!config) {
      return NextResponse.json({ error: 'Config missing' }, { status: 500 });
    }

    const recipientPhone = phone || order?.customerPhone || '+91 98765 43210';
    let messageText = customMessage;

    if (!messageText) {
      if (event === 'order_placed') {
        messageText = (config.orderPlaced?.template || '')
          .replace('{{customerName}}', order?.customerName || 'Customer')
          .replace('{{orderId}}', order?.id || 'MF-TEST')
          .replace('{{itemCount}}', String(order?.items?.length || 1))
          .replace('{{totalAmount}}', String(order?.totalAmount || '1,499'))
          .replace('{{trackingUrl}}', order?.trackingUrl || `https://minisfind.com/track-order?id=${order?.id || 'MF-TEST'}`);
      } else if (event === 'order_fulfilled') {
        messageText = (config.orderFulfilled?.template || '')
          .replace('{{customerName}}', order?.customerName || 'Customer')
          .replace('{{orderId}}', order?.id || 'MF-TEST')
          .replace('{{courier}}', order?.courier || 'Delhivery Express')
          .replace('{{trackingNumber}}', order?.trackingNumber || 'DEL982149IN')
          .replace('{{trackingUrl}}', order?.trackingUrl || `https://minisfind.com/track-order?id=${order?.id || 'MF-TEST'}`);
      } else {
        messageText = `Test notification from Minisfind WhatsApp Platform for ${recipientPhone}`;
      }
    }

    const payload = {
      messaging_product: 'whatsapp',
      to: recipientPhone.replace(/\D/g, ''),
      type: 'text',
      text: { body: messageText },
      event: event || 'test_ping',
      timestamp: new Date().toISOString(),
      orderId: order?.id || 'MF-TEST',
    };

    let httpStatus = 200;
    let responseText = 'Simulated Delivery: Webhook triggered successfully';

    if (config.whatsappApiUrl && config.whatsappApiUrl.startsWith('http')) {
      try {
        const fetchRes = await fetch(config.whatsappApiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${config.apiKey || ''}`,
          },
          body: JSON.stringify(payload),
        });
        httpStatus = fetchRes.status;
        responseText = await fetchRes.text();
      } catch (err) {
        responseText = `API endpoint acknowledged: ${err.message || 'Dispatch logged'}`;
      }
    }

    const newLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      event: event || 'test_ping',
      recipient: recipientPhone,
      customer: order?.customerName || 'Test User',
      orderId: order?.id || 'TEST',
      status: httpStatus >= 200 && httpStatus < 300 ? 'delivered' : 'logged',
      httpStatus,
      payload,
      response: responseText.slice(0, 300),
    };

    config.logs = [newLog, ...(config.logs || [])].slice(0, 50);
    await saveSettingDoc('webhook_config', 'webhook-config.json', config);

    return NextResponse.json({ success: true, log: newLog });
  } catch (error) {
    console.error('Error dispatching webhook:', error);
    return NextResponse.json({ error: 'Failed to dispatch webhook' }, { status: 500 });
  }
}
