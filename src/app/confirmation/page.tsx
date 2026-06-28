'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { Suspense } from 'react';
import NavBar from '../components/NavBar';

function ConfirmationContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const status = searchParams.get('status');
  const seatLabel = searchParams.get('seat');

  return (
    <>
      <NavBar />
      <main className="container text-center" style={{ maxWidth: '500px' }}>
        <div className="card">
          {status === 'success' ? (
            <>
              <div className="success-icon">✓</div>
              <h2>Reservation Confirmed!</h2>
              {seatLabel && <p style={{ fontSize: '1.25rem', fontWeight: 600, margin: '1rem 0' }}>{seatLabel} is yours.</p>}
              <p style={{ color: '#666', marginBottom: '1.5rem' }}>
                Your payment was successful and your seat has been reserved.
              </p>
            </>
          ) : (
            <>
              <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#fef2f2', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', margin: '0 auto 1rem' }}>✕</div>
              <h2>Payment Failed</h2>
              <p style={{ color: '#666', margin: '1rem 0' }}>
                Your payment could not be processed. Please try again.
              </p>
            </>
          )}
          <button onClick={() => router.push('/')} className="btn btn-primary">
            Back to Seats
          </button>
        </div>
      </main>
    </>
  );
}

export default function ConfirmationPage() {
  return (
    <Suspense fallback={
      <>
        <NavBar />
        <div className="container text-center mt-4"><p>Loading...</p></div>
      </>
    }>
      <ConfirmationContent />
    </Suspense>
  );
}
