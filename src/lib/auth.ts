import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const sessionSecret = process.env.SESSION_SECRET;
if (!sessionSecret || sessionSecret.length < 32) {
  throw new Error('SESSION_SECRET must be set to at least 32 characters. Copy .env.example to .env.local and generate one with: openssl rand -base64 32');
}
const secret = new TextEncoder().encode(sessionSecret);
const cookieName = 'stillword_session';

export async function createSession(userId: string) {
  const token = await new SignJWT({ sub: userId }).setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime('7d').sign(secret);
  const cookieStore = await cookies();
  cookieStore.set(cookieName, token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 7 });
}

export async function getUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(cookieName)?.value;
  if (!token) return null;
  try { const { payload } = await jwtVerify(token, secret); return typeof payload.sub === 'string' ? payload.sub : null; }
  catch { return null; }
}

export async function requireUser() {
  const id = await getUserId();
  if (!id) redirect('/login');
  return id;
}

export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.delete(cookieName);
}
