import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { createPaymentIntent, confirmPayment } from '@/lib/payment';

export async function POST(request: NextRequest) {
  const user = getSession();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const { reservationId } = await request.json();

  if (!reservationId) {
    return NextResponse.json({ error: 'reservationId required' }, { status: 400 });
  }

  const db = getDb();

  const reservation = db.prepare(`
    SELECT r.id, r.user_id, r.seat_id, r.status, s.label as seat_label
    FROM reservations r JOIN seats s ON s.id = r.seat_id
    WHERE r.id = ?
  `).get(reservationId) as { id: number; user_id: number; seat_id: number; status: string; seat_label: string } | undefined;

  if (!reservation) {
    return NextResponse.json({ error: 'Reservation not found' }, { status: 404 });
  }

  if (reservation.user_id !== user.id) {
    return NextResponse.json({ error: 'Reservation belongs to another user' }, { status: 403 });
  }

  if (reservation.status !== 'pending') {
    return NextResponse.json({ error: `Reservation is already ${reservation.status}` }, { status: 409 });
  }

  try {
    const paymentIntent = await createPaymentIntent(2500);

    db.prepare('UPDATE reservations SET payment_intent_id = ? WHERE id = ?')
      .run(paymentIntent.id, reservationId);

    const result = await confirmPayment(paymentIntent.id);

    const finalStatus = result.status === 'succeeded' ? 'completed' : 'failed';

    db.transaction(() => {
      db.prepare(`
        UPDATE reservations SET status = ?, completed_at = datetime('now') WHERE id = ?
      `).run(finalStatus, reservationId);

      if (result.status === 'succeeded') {
        db.prepare(`
          UPDATE seats SET status = 'reserved', reserved_by = ?, reserved_at = datetime('now'),
            held_by = NULL, held_at = NULL
          WHERE id = ?
        `).run(user.id, reservation.seat_id);
      } else {
        db.prepare(`
          UPDATE seats SET status = 'available', held_by = NULL, held_at = NULL
          WHERE id = ?
        `).run(reservation.seat_id);
      }
    })();

    return NextResponse.json({
      success: result.status === 'succeeded',
      reservationId: reservation.id,
      seatLabel: reservation.seat_label,
      status: finalStatus,
    });
  } catch (e) {
    return NextResponse.json({ error: 'Payment processing failed' }, { status: 500 });
  }
}
