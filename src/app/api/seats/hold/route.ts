import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function POST(request: NextRequest) {
  const user = getSession();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const { seatId } = await request.json();

  if (!seatId || ![1, 2, 3].includes(seatId)) {
    return NextResponse.json({ error: 'Invalid seat' }, { status: 400 });
  }

  const db = getDb();

  try {
    const result = db.transaction(() => {
      const seat = db.prepare('SELECT id, status FROM seats WHERE id = ?').get(seatId) as
        { id: number; status: string } | undefined;

      if (!seat) {
        throw new Error('Seat not found');
      }
      if (seat.status !== 'available') {
        throw new Error('Seat is not available');
      }

      db.prepare(`
        UPDATE seats SET status = 'held', held_by = ?, held_at = datetime('now')
        WHERE id = ? AND status = 'available'
      `).run(user.id, seatId);

      const reservation = db.prepare(`
        INSERT INTO reservations (user_id, seat_id, status)
        VALUES (?, ?, 'pending')
      `).run(user.id, seatId);

      return { reservationId: reservation.lastInsertRowid, seatId };
    })();

    return NextResponse.json(result, { status: 201 });
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Failed to hold seat';
    const status = message === 'Seat is not available' || message === 'Seat not found' ? 409 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
