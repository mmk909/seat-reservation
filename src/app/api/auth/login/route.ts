import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { verifyPassword, createToken, setSessionCookie } from '@/lib/auth';

export async function POST(request: NextRequest) {
  const { email, password } = await request.json();

  if (!email || !password) {
    return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
  }

  const db = getDb();
  const row = db.prepare('SELECT id, email, password_hash FROM users WHERE email = ?').get(email) as
    { id: number; email: string; password_hash: string } | undefined;

  if (!row || !verifyPassword(password, row.password_hash)) {
    return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
  }

  const user = { id: row.id, email: row.email };
  const token = createToken(user);
  setSessionCookie(token);

  return NextResponse.json({ user });
}
