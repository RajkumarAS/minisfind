import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { isAdminAuthenticated, unauthorizedAdminResponse } from '@/lib/adminAuth';
import {
  getStorageHealthStatus,
  isPostgresConfigured,
  saveCustomersList,
  saveOrdersList,
  saveProductsList,
  saveReviewsList,
  saveSettingDoc,
} from '@/lib/db';

export const dynamic = 'force-dynamic';

function loadBundledJson(name, fallback) {
  try {
    const p = path.join(process.cwd(), 'src', 'data', name);
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {
    return fallback;
  }
}

export async function GET() {
  if (!isAdminAuthenticated()) {
    return unauthorizedAdminResponse();
  }
  const health = await getStorageHealthStatus();
  return NextResponse.json(health);
}

// Force seed/sync bundled JSON files into PostgreSQL database
export async function POST() {
  if (!isAdminAuthenticated()) {
    return unauthorizedAdminResponse();
  }
  if (!isPostgresConfigured()) {
    return NextResponse.json(
      { error: 'DATABASE_URL is not configured yet in environment variables.' },
      { status: 400 }
    );
  }
  try {
    const products = loadBundledJson('products.json', []);
    const orders = loadBundledJson('orders.json', []);
    const customers = loadBundledJson('customers.json', []);
    const reviews = loadBundledJson('reviews.json', []);
    const siteConfig = loadBundledJson('site-config.json', null);
    const webhookConfig = loadBundledJson('webhook-config.json', null);

    await Promise.all([
      saveProductsList(products),
      saveOrdersList(orders),
      saveCustomersList(customers),
      saveReviewsList(reviews),
      siteConfig ? saveSettingDoc('site_config', 'site-config.json', siteConfig) : Promise.resolve(),
      webhookConfig ? saveSettingDoc('webhook_config', 'webhook-config.json', webhookConfig) : Promise.resolve(),
    ]);

    const health = await getStorageHealthStatus();
    return NextResponse.json({
      success: true,
      message: 'Synced all catalog, orders, customers, reviews & store settings to PostgreSQL!',
      health,
    });
  } catch (err) {
    console.error('Database sync error:', err);
    return NextResponse.json({ error: err.message || 'Database sync failed' }, { status: 500 });
  }
}
