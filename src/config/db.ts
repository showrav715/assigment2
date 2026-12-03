import { Pool } from 'pg';
import AppError from '../utils/appError';
import { env } from './env';

const isLocal =
  env.DATABASE_URL.includes('localhost') || env.DATABASE_URL.includes('127.0.0.1');

export const pool = new Pool({
  connectionString: env.DATABASE_URL,
  ssl: isLocal ? false : { rejectUnauthorized: false },
  max: process.env.VERCEL ? 1 : 10,
});

let initPromise: Promise<void> | null = null;

export async function connectDB() {
  if (!env.DATABASE_URL) {
    throw new AppError('DATABASE_URL is not set', 500);
  }

  if (!initPromise) {
    initPromise = createTables().catch((err) => {
      initPromise = null;
      throw err;
    });
  }

  await initPromise;
}

async function createTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(20) NOT NULL DEFAULT 'attendee',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      CONSTRAINT users_role_check CHECK (role IN ('attendee', 'organizer'))
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS events (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      description TEXT NOT NULL,
      category VARCHAR(100) NOT NULL,
      date TIMESTAMPTZ NOT NULL,
      location VARCHAR(255) NOT NULL,
      total_seats INTEGER NOT NULL,
      available_seats INTEGER NOT NULL,
      price NUMERIC(10, 2) NOT NULL,
      organizer_id INTEGER NOT NULL REFERENCES users(id),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      CONSTRAINT events_total_seats_check CHECK (total_seats > 0),
      CONSTRAINT events_available_seats_min_check CHECK (available_seats >= 0),
      CONSTRAINT events_available_seats_max_check CHECK (available_seats <= total_seats),
      CONSTRAINT events_price_check CHECK (price >= 0)
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS bookings (
      id SERIAL PRIMARY KEY,
      event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      attendee_id INTEGER NOT NULL REFERENCES users(id),
      tickets_booked INTEGER NOT NULL,
      total_price NUMERIC(10, 2) NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'confirmed',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      CONSTRAINT bookings_tickets_booked_check CHECK (tickets_booked > 0),
      CONSTRAINT bookings_total_price_check CHECK (total_price >= 0),
      CONSTRAINT bookings_status_check CHECK (status IN ('confirmed', 'cancelled'))
    )
  `);

  console.log('Database connected and tables are ready');
}
