import { pool } from '../../config/db';
import AppError from '../../utils/appError';
import { formatBooking } from '../../utils/format';
import { ICreateBookingPayload } from './booking.interface';

const isEventPassed = (date: Date | string) => {
  return new Date(date).getTime() <= Date.now();
};

const createBooking = async (userId: number, payload: ICreateBookingPayload) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const eventResult = await client.query('SELECT * FROM events WHERE id = $1 FOR UPDATE', [
      payload.event_id,
    ]);

    const event = eventResult.rows[0];

    if (!event) {
      throw new AppError('Event not found', 404);
    }

    if (Number(event.organizer_id) === Number(userId)) {
      throw new AppError('You are not allowed to book tickets for your own event', 403);
    }

    if (isEventPassed(event.date)) {
      throw new AppError('Cannot book tickets for an event that has already passed', 400);
    }

    if (Number(event.available_seats) < Number(payload.tickets_booked)) {
      throw new AppError('Insufficient available seats for this event', 400);
    }

    const totalPrice = (Number(event.price) * payload.tickets_booked).toFixed(2);

    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1, updated_at = NOW()
       WHERE id = $2`,
      [payload.tickets_booked, payload.event_id]
    );

    const bookingResult = await client.query(
      `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
       VALUES ($1, $2, $3, $4, 'confirmed')
       RETURNING *`,
      [payload.event_id, userId, payload.tickets_booked, totalPrice]
    );

    await client.query('COMMIT');

    return formatBooking(bookingResult.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const getUserBookings = async (userId: number) => {
  const result = await pool.query(
    `SELECT
       b.id,
       b.tickets_booked,
       b.total_price,
       b.status,
       b.created_at,
       e.id AS event_id,
       e.title AS event_title,
       e.date AS event_date,
       e.location AS event_location
     FROM bookings b
     JOIN events e ON e.id = b.event_id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC`,
    [userId]
  );

  return result.rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: new Date(row.event_date).toISOString(),
      location: row.event_location,
    },
    tickets_booked: Number(row.tickets_booked),
    total_price: Number(row.total_price).toFixed(2),
    status: row.status,
    created_at: new Date(row.created_at).toISOString(),
  }));
};

const cancelBooking = async (bookingId: number, userId: number) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const bookingResult = await client.query('SELECT * FROM bookings WHERE id = $1 FOR UPDATE', [
      bookingId,
    ]);

    const booking = bookingResult.rows[0];

    if (!booking) {
      throw new AppError('Booking not found', 404);
    }

    if (Number(booking.attendee_id) !== Number(userId)) {
      throw new AppError('You are not allowed to cancel this booking', 403);
    }

    if (booking.status === 'cancelled') {
      throw new AppError('Booking is already cancelled', 409);
    }

    const eventResult = await client.query('SELECT * FROM events WHERE id = $1 FOR UPDATE', [
      booking.event_id,
    ]);

    const event = eventResult.rows[0];

    if (!event) {
      throw new AppError('Event not found', 404);
    }

    if (isEventPassed(event.date)) {
      throw new AppError('Cannot cancel booking after the event has started', 400);
    }

    const updatedBooking = await client.query(
      `UPDATE bookings
       SET status = 'cancelled', updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [bookingId]
    );

    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1, updated_at = NOW()
       WHERE id = $2`,
      [booking.tickets_booked, booking.event_id]
    );

    await client.query('COMMIT');

    return formatBooking(updatedBooking.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

export const BookingService = {
  createBooking,
  getUserBookings,
  cancelBooking,
};
