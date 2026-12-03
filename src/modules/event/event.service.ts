import { pool } from '../../config/db';
import AppError from '../../utils/appError';
import { formatEvent } from '../../utils/format';
import { ICreateEventPayload, IUpdateEventPayload } from './event.interface';

const findEventById = async (id: number) => {
  const result = await pool.query('SELECT * FROM events WHERE id = $1', [id]);
  return result.rows[0] || null;
};

const createEvent = async (organizerId: number, payload: ICreateEventPayload) => {
  const result = await pool.query(
    `INSERT INTO events
      (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING *`,
    [
      payload.title.trim(),
      payload.description.trim(),
      payload.category.trim(),
      payload.date,
      payload.location.trim(),
      payload.total_seats,
      Number(payload.price).toFixed(2),
      organizerId,
    ]
  );

  return formatEvent(result.rows[0]);
};

const getAllEvents = async (search?: string) => {
  let result;

  if (search && search.trim()) {
    const searchTerm = `%${search.trim()}%`;
    result = await pool.query(
      `SELECT * FROM events
       WHERE title ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC`,
      [searchTerm]
    );
  } else {
    result = await pool.query('SELECT * FROM events ORDER BY created_at DESC');
  }

  return result.rows.map(formatEvent);
};

const getEventById = async (id: number) => {
  const result = await pool.query(
    `SELECT
       e.*,
       u.id AS org_id,
       u.name AS org_name,
       u.email AS org_email
     FROM events e
     JOIN users u ON u.id = e.organizer_id
     WHERE e.id = $1`,
    [id]
  );

  const row = result.rows[0];

  if (!row) {
    throw new AppError('Event not found', 404);
  }

  return {
    ...formatEvent(row),
    organizer: {
      id: row.org_id,
      name: row.org_name,
      email: row.org_email,
    },
  };
};

const updateEvent = async (id: number, userId: number, payload: IUpdateEventPayload) => {
  const event = await findEventById(id);

  if (!event) {
    throw new AppError('Event not found', 404);
  }

  if (Number(event.organizer_id) !== Number(userId)) {
    throw new AppError('You are not allowed to update this event', 403);
  }

  const fields: string[] = [];
  const values: Array<string | number> = [];
  let index = 1;

  const allowedFields: Array<keyof IUpdateEventPayload> = [
    'title',
    'description',
    'category',
    'date',
    'location',
    'total_seats',
    'price',
  ];

  for (const key of allowedFields) {
    if (payload[key] !== undefined) {
      fields.push(`${key} = $${index}`);

      if (key === 'price') {
        values.push(Number(payload.price).toFixed(2));
      } else if (key === 'title' || key === 'description' || key === 'category' || key === 'location') {
        values.push(String(payload[key]).trim());
      } else {
        values.push(payload[key] as string | number);
      }

      index += 1;
    }
  }

  if (fields.length === 0) {
    throw new AppError('Validation Error', 400, [
      { field: 'body', message: 'At least one field is required' },
    ]);
  }

  if (payload.total_seats !== undefined) {
    const soldResult = await pool.query(
      `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
       FROM bookings
       WHERE event_id = $1 AND status = 'confirmed'`,
      [id]
    );

    const sold = Number(soldResult.rows[0].sold);

    if (payload.total_seats < sold) {
      throw new AppError('Cannot reduce total seats below tickets already sold', 400);
    }

    fields.push(`available_seats = $${index}`);
    values.push(payload.total_seats - sold);
    index += 1;
  }

  fields.push('updated_at = NOW()');
  values.push(id);

  const result = await pool.query(
    `UPDATE events SET ${fields.join(', ')} WHERE id = $${index} RETURNING *`,
    values
  );

  return formatEvent(result.rows[0]);
};

const deleteEvent = async (id: number, userId: number) => {
  const event = await findEventById(id);

  if (!event) {
    throw new AppError('Event not found', 404);
  }

  if (Number(event.organizer_id) !== Number(userId)) {
    throw new AppError('You are not allowed to delete this event', 403);
  }

  const confirmed = await pool.query(
    `SELECT id FROM bookings WHERE event_id = $1 AND status = 'confirmed' LIMIT 1`,
    [id]
  );

  if (confirmed.rows.length > 0) {
    throw new AppError('Cannot delete event with confirmed bookings', 400);
  }

  await pool.query('DELETE FROM events WHERE id = $1', [id]);
};

export const EventService = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
