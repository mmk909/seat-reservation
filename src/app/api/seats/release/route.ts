import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function POST(request: NextRequest) {
  const user = getSession();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const { seatId } = await request.json();

  if (!seatId) {
    return NextResponse.json({ error: 'seatId required' }, { status: 400 });
  }

  const db = getDb();

  db.transaction(() => {
    db.prepare(`
      UPDATE seats SET status = 'available', held_by = NULL, held_at = NULL
      WHERE id = ? AND held_by = ?
    `).run(seatId, user.id);

    db.prepare(`
      UPDATE reservations SET status = 'cancelled', completed_at = datetime('now')
      WHERE seat_id = ? AND user_id = ? AND status = 'pending'
    `).run(seatId, user.id);
  })();

  return NextResponse.json({ success: true });
}
