import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

const HOLD_EXPIRY_MINUTES = 10;

export async function GET() {
  const db = getDb();

  db.prepare(`
    UPDATE seats SET status = 'available', held_by = NULL, held_at = NULL
    WHERE status = 'held' AND held_at IS NOT NULL
    AND datetime(held_at, '+' || ? || ' minutes') < datetime('now')
  `).run(HOLD_EXPIRY_MINUTES);

  const seats = db.prepare('SELECT id, label, status, held_by FROM seats ORDER BY id').all();

  return NextResponse.json({ seats });
}
