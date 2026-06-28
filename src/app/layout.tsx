import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Seat Reservation',
  description: 'Reserve your seat',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
