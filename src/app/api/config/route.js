import { NextResponse } from 'next/server';
import { isAdminAuthenticated, unauthorizedAdminResponse } from '@/lib/adminAuth';
import { getSettingDoc, saveSettingDoc } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const config = await getSettingDoc('site_config', 'site-config.json');
  if (!config) {
    return NextResponse.json({ error: 'Config not found' }, { status: 404 });
  }
  return NextResponse.json(config);
}

export async function PUT(request) {
  if (!isAdminAuthenticated()) {
    return unauthorizedAdminResponse();
  }
  try {
    const updatedConfig = await request.json();
    const currentConfig = (await getSettingDoc('site_config', 'site-config.json')) || {};

    const mergedConfig = {
      ...currentConfig,
      ...updatedConfig,
    };

    await saveSettingDoc('site_config', 'site-config.json', mergedConfig);
    return NextResponse.json({ success: true, config: mergedConfig });
  } catch (error) {
    console.error('Error updating site config:', error);
    return NextResponse.json({ error: 'Failed to update config' }, { status: 500 });
  }
}
