# Seat Reservation Platform

A small public seat reservation platform built with Next.js 14, SQLite, JWT authentication, and a mock payment provider.

## Features

- **3 seats** available for reservation
- **JWT-based authentication** with 90-day session expiry
- **Seat hold mechanism** with 10-minute expiry to prevent conflicts
- **Mock payment provider** simulating Stripe-style payment flow
- **Pessimistic locking** via SQLite transactions for concurrency safety
- **Input validation** on all endpoints

## Architecture

```
src/
├── app/
│   ├── api/
│   │   ├── auth/         # Signup, login, logout, me
│   │   ├── seats/        # List, hold, release
│   │   └── payment/      # Confirm payment
│   ├── components/       # NavBar
│   ├── login/            # Login/signup page
│   ├── payment/          # Payment page
│   ├── confirmation/     # Success/failure page
│   ├── page.tsx          # Home (seat selection)
│   └── layout.tsx
├── lib/
│   ├── db.ts             # SQLite + schema init
│   ├── auth.ts           # JWT + bcrypt + session
│   └── payment.ts        # Mock payment provider
```

### Design Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| **Database** | SQLite (better-sqlite3) | Zero setup, WAL mode for concurrent reads, synchronous writes provide strong consistency |
| **Auth** | JWT + httpOnly cookies | Stateless sessions, 90-day expiry, no external provider dependency |
| **Concurrency** | SQLite IMMEDIATE transactions | Prevents double-booking without requiring a separate locking service |
| **Payment** | Mock provider with simulated delay | Represents real-world async payment flow, 95% success rate for testing |
| **UI** | Client components with API calls | Simple, pragmatic for a small app; no SSR complexity |

### Reservation Flow

1. **View seats** → `GET /api/seats` (expired holds cleaned up on read)
2. **Hold seat** → `POST /api/seats/hold` (pessimistic lock via transaction)
3. **Pay** → `POST /api/payment/confirm` (mock payment + finalize reservation)
4. **Confirm** → Seat marked reserved, user redirected to confirmation page

### Failure Handling

- **Payment failure**: Seat released back to available, reservation marked `failed`
- **Hold timeout**: Seats held >10 minutes auto-released on next list request
- **Concurrent hold**: Only one user can hold a seat; second gets 409
- **Session expiry**: JWT verification fails, user redirected to login

## Setup

### Prerequisites

- Node.js 18+
- npm

### Quick Start

```bash
git clone <repo-url>
cd seat-reservation
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DATABASE_URL` | `file:./data/seat-reservation.db` | SQLite database path |
| `JWT_SECRET` | `dev-secret-key-change-in-prod` | Secret for signing tokens |
| `SESSION_EXPIRY_DAYS` | `90` | Session lifetime in days |

### Build for Production

```bash
npm run build
npm start
```

## API Reference

### Auth

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/signup` | `{email, password}` | Create account |
| POST | `/api/auth/login` | `{email, password}` | Log in |
| GET | `/api/auth/me` | — | Get current user |
| POST | `/api/auth/logout` | — | Clear session |

### Seats

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| GET | `/api/seats` | — | List all seats |
| POST | `/api/seats/hold` | `{seatId}` | Hold a seat for payment |
| POST | `/api/seats/release` | `{seatId}` | Release a held seat |

### Payment

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| POST | `/api/payment/confirm` | `{reservationId}` | Process payment |

## Operational Considerations

For production, the following should be addressed:

1. **Database**: Replace SQLite with PostgreSQL for concurrent write scalability
2. **Payment**: Integrate Stripe/Plaid real payment provider
3. **Auth**: Use a proper identity provider (Auth0, Clerk) with MFA
4. **Rate limiting**: Add to prevent abuse of hold endpoint
5. **HTTPS**: Ensure TLS termination in production
6. **Secrets**: Use a secrets manager (Vault, AWS Secrets Manager) for JWT_SECRET
7. **Observability**: Add structured logging, metrics, and tracing
8. **Graceful degradation**: Handle payment provider downtime consistently
