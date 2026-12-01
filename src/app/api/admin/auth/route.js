import { NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  getAdminSession,
  usingDefaultAdminCredentials,
  verifyAdminCredentials,
} from '@/lib/adminAuth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = getAdminSession();
  return NextResponse.json({
    authenticated: Boolean(session),
    username: session?.u || null,
    usingDefaultCredentials: usingDefaultAdminCredentials(),
  });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const username = String(body.username || '').trim();
    const password = String(body.password || '');

    if (!verifyAdminCredentials(username, password)) {
      return NextResponse.json(
        { error: 'Invalid admin username or password' },
        { status: 401 }
      );
    }

    const token = createAdminSessionToken(username);
    const response = NextResponse.json({
      success: true,
      authenticated: true,
      username,
      usingDefaultCredentials: usingDefaultAdminCredentials(),
    });

    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production' && process.env.FORCE_HTTPS_COOKIE === 'true',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch (err) {
    console.error('Admin auth POST error:', err);
    return NextResponse.json({ error: 'Authentication failed' }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true, authenticated: false });
  response.cookies.set(ADMIN_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  return response;
}
