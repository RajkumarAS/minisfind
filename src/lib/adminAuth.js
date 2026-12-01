import crypto from 'crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export const ADMIN_COOKIE_NAME = 'minisfind_admin_session';

function getAdminConfig() {
  const username = process.env.ADMIN_USERNAME || 'admin';
  const password = process.env.ADMIN_PASSWORD || 'minisfind2026';
  const secret =
    process.env.ADMIN_SESSION_SECRET ||
    crypto.createHash('sha256').update(`mf-secret:${password}`).digest('hex');

  return {
    username,
    password,
    secret,
    usingDefaultCredentials: !process.env.ADMIN_PASSWORD,
  };
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function usingDefaultAdminCredentials() {
  return getAdminConfig().usingDefaultCredentials;
}

export function getExpectedAdminUsername() {
  return getAdminConfig().username;
}

export function verifyAdminCredentials(username, password) {
  const cfg = getAdminConfig();
  return safeEqual(String(username || '').trim(), cfg.username) && safeEqual(String(password || ''), cfg.password);
}

export function createAdminSessionToken(username) {
  const cfg = getAdminConfig();
  const payload = Buffer.from(
    JSON.stringify({
      u: username || cfg.username,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', cfg.secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyAdminSessionToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;

  const cfg = getAdminConfig();
  const expectedSig = crypto.createHmac('sha256', cfg.secret).update(payload).digest('base64url');
  if (!safeEqual(sig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function getAdminSession() {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    return verifyAdminSessionToken(token);
  } catch {
    return null;
  }
}

export function isAdminAuthenticated() {
  return Boolean(getAdminSession());
}

export function unauthorizedAdminResponse(message = 'Admin authentication required') {
  return NextResponse.json({ error: message }, { status: 401 });
}
