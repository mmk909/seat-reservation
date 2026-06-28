import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_PATH = process.env.DATABASE_URL?.replace('file:', '') || path.join(process.cwd(), 'data', 'seat-reservation.db');

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!db) {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    initSchema();
  }
  return db;
}

function initSchema() {
  db!.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS seats (
      id INTEGER PRIMARY KEY,
      label TEXT NOT NULL UNIQUE,
      status TEXT NOT NULL DEFAULT 'available' CHECK(status IN ('available', 'held', 'reserved')),
      held_by INTEGER REFERENCES users(id),
      held_at TEXT,
      reserved_by INTEGER REFERENCES users(id),
      reserved_at TEXT
    );

    CREATE TABLE IF NOT EXISTS reservations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      seat_id INTEGER NOT NULL REFERENCES seats(id),
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'completed', 'failed', 'cancelled')),
      payment_intent_id TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      completed_at TEXT
    );
  `);

  const count = db!.prepare('SELECT COUNT(*) as count FROM seats').get() as { count: number };
  if (count.count === 0) {
    const insert = db!.prepare('INSERT INTO seats (id, label, status) VALUES (?, ?, ?)');
    insert.run(1, 'Seat A', 'available');
    insert.run(2, 'Seat B', 'available');
    insert.run(3, 'Seat C', 'available');
  }
}

if (require.main === module) {
  getDb();
  console.log('Database initialized at', DB_PATH);
  process.exit(0);
}
