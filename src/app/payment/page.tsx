'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { Suspense, useState } from 'react';
import NavBar from '../components/NavBar';

function PaymentForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const reservationId = searchParams.get('reservationId');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!reservationId) {
    router.push('/');
    return null;
  }

  const handlePayment = async () => {
    setLoading(true);
    setError('');

    const res = await fetch('/api/payment/confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reservationId: Number(reservationId) }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || 'Payment failed');
      return;
    }

    router.push(`/confirmation?status=${data.success ? 'success' : 'failed'}&seat=${data.seatLabel}`);
  };

  return (
    <>
      <NavBar />
      <main className="container" style={{ maxWidth: '500px' }}>
        <div className="card">
          <h2>Complete Payment</h2>

          <div className="text-center mb-4">
            <p className="price-label">Total</p>
            <div className="price">$25.00</div>
          </div>

          <div style={{ background: '#f9fafb', border: '1px solid #e5e5e5', borderRadius: '0.375rem', padding: '1rem', marginBottom: '1rem' }}>
            <p style={{ fontSize: '0.875rem', color: '#666', marginBottom: '0.25rem' }}>Mock Payment Details</p>
            <p style={{ fontSize: '0.75rem', color: '#999' }}>
              This is a simulated payment. No real charges will be made.
            </p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <button
            onClick={handlePayment}
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.75rem 1rem', fontSize: '1.125rem' }}
            disabled={loading}
          >
            {loading ? 'Processing...' : 'Pay $25.00'}
          </button>

          <p className="mt-2 text-center">
            <a href="/" style={{ fontSize: '0.875rem' }}>Cancel and return</a>
          </p>
        </div>
      </main>
    </>
  );
}

export default function PaymentPage() {
  return (
    <Suspense fallback={
      <>
        <NavBar />
        <div className="container text-center mt-4"><p>Loading...</p></div>
      </>
    }>
      <PaymentForm />
    </Suspense>
  );
}
