'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import NavBar from './components/NavBar';

interface Seat {
  id: number;
  label: string;
  status: string;
  held_by: number | null;
}

interface User {
  id: number;
  email: string;
}

export default function Home() {
  const [seats, setSeats] = useState<Seat[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [holding, setHolding] = useState<number | null>(null);
  const router = useRouter();

  const fetchData = async () => {
    const [meRes, seatsRes] = await Promise.all([
      fetch('/api/auth/me'),
      fetch('/api/seats'),
    ]);
    if (meRes.ok) {
      const data = await meRes.json();
      setUser(data.user);
    }
    const seatsData = await seatsRes.json();
    setSeats(seatsData.seats);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleSelectSeat = async (seatId: number) => {
    if (!user) {
      router.push('/login');
      return;
    }
    setHolding(seatId);
    setError('');

    const res = await fetch('/api/seats/hold', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ seatId }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || 'Failed to hold seat');
      setHolding(null);
      fetchData();
      return;
    }

    const data = await res.json();
    router.push(`/payment?reservationId=${data.reservationId}`);
  };

  const getSeatClass = (status: string) => {
    switch (status) {
      case 'available': return 'seat seat-available';
      case 'held': return 'seat seat-held';
      case 'reserved': return 'seat seat-reserved';
      default: return 'seat';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'available': return 'Available';
      case 'held': return 'In Progress';
      case 'reserved': return 'Reserved';
      default: return status;
    }
  };

  if (loading) return (
    <>
      <NavBar />
      <div className="container text-center mt-4"><p>Loading...</p></div>
    </>
  );

  return (
    <>
      <NavBar />
      <main className="container">
        <div className="text-center mb-4">
          <h1>Select Your Seat</h1>
          <p style={{ color: '#666' }}>Only 3 seats available. Reserve yours now.</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="seat-grid">
          {seats.map(seat => (
            <button
              key={seat.id}
              className={getSeatClass(seat.status)}
              onClick={() => handleSelectSeat(seat.id)}
              disabled={seat.status !== 'available' || holding === seat.id}
              style={{ cursor: seat.status === 'available' && user ? 'pointer' : 'not-allowed' }}
            >
              <div className="seat-number">{seat.label}</div>
              <div className="seat-status">{getStatusLabel(seat.status)}</div>
              {holding === seat.id && <span style={{ fontSize: '0.75rem' }}>Holding...</span>}
            </button>
          ))}
        </div>

        <div className="card text-center">
          <p style={{ color: '#666', marginBottom: '0.5rem' }}>Price per seat</p>
          <div className="price">$25.00</div>
        </div>
      </main>
    </>
  );
}
