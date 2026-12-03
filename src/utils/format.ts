function toIso(value: Date | string): string {
  return new Date(value).toISOString();
}

function money(value: string | number): string {
  return Number(value).toFixed(2);
}

export function formatUser(row: {
  id: number;
  name: string;
  email: string;
  role: string;
  created_at: Date | string;
  updated_at: Date | string;
}) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    created_at: toIso(row.created_at),
    updated_at: toIso(row.updated_at),
  };
}

export function formatEvent(row: {
  id: number;
  title: string;
  description: string;
  category: string;
  date: Date | string;
  location: string;
  total_seats: number;
  available_seats: number;
  price: string | number;
  organizer_id: number;
  created_at: Date | string;
  updated_at: Date | string;
}) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    date: toIso(row.date),
    location: row.location,
    total_seats: Number(row.total_seats),
    available_seats: Number(row.available_seats),
    price: money(row.price),
    organizer_id: row.organizer_id,
    created_at: toIso(row.created_at),
    updated_at: toIso(row.updated_at),
  };
}

export function formatBooking(row: {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string | number;
  status: string;
  created_at: Date | string;
  updated_at: Date | string;
}) {
  return {
    id: row.id,
    event_id: row.event_id,
    attendee_id: row.attendee_id,
    tickets_booked: Number(row.tickets_booked),
    total_price: money(row.total_price),
    status: row.status,
    created_at: toIso(row.created_at),
    updated_at: toIso(row.updated_at),
  };
}
