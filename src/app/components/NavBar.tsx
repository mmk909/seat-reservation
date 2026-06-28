'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function NavBar() {
  const [user, setUser] = useState<{ id: number; email: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetch('/api/auth/me')
      .then(r => r.ok ? r.json() : { user: null })
      .then(data => { setUser(data.user); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    router.push('/');
    router.refresh();
  };

  return (
    <nav className="nav">
      <div className="nav-inner">
        <a href="/" className="nav-title">Seat Reservation</a>
        <div className="nav-links">
          {!loading && !user && (
            <a href="/login" className="btn btn-primary">Login</a>
          )}
          {user && (
            <>
              <span className="nav-email">{user.email}</span>
              <button onClick={handleLogout} className="btn btn-secondary">Logout</button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
