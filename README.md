# EventHive API

Event and ticket booking backend. Users can sign up as an attendee or organizer, browse events, book seats, and organizers can create/update/delete their own events.

## Links

- **Live API:** https://eventhive-79t1w250z-showrav715s-projects.vercel.app
- **Interview video:** Add your Google Drive or unlisted YouTube link here

## Tech stack

- Node.js 22+
- TypeScript (strict)
- Express 5
- PostgreSQL with `pg` Pool (no ORM)
- bcrypt
- jsonwebtoken
- Zod

## Project structure

```text
├── README.md
├── package.json
├── tsconfig.json
├── schema.sql
└── src/
    ├── app.ts
    ├── config/
    │   ├── db.ts
    │   └── env.ts
    ├── interfaces/
    │   └── index.d.ts
    ├── middleware/
    │   ├── auth.middleware.ts
    │   ├── error.middleware.ts
    │   └── validate.middleware.ts
    ├── modules/
    │   ├── auth/
    │   │   ├── auth.controller.ts
    │   │   ├── auth.interface.ts
    │   │   ├── auth.route.ts
    │   │   ├── auth.service.ts
    │   │   └── auth.validation.ts
    │   ├── booking/
    │   │   ├── booking.controller.ts
    │   │   ├── booking.interface.ts
    │   │   ├── booking.route.ts
    │   │   ├── booking.service.ts
    │   │   └── booking.validation.ts
    │   └── event/
    │       ├── event.controller.ts
    │       ├── event.interface.ts
    │       ├── event.route.ts
    │       ├── event.service.ts
    │       └── event.validation.ts
    ├── routes/
    │   └── index.ts
    ├── server.ts
    └── utils/
        ├── appError.ts
        ├── catchAsync.ts
        ├── format.ts
        ├── jwt.ts
        └── sendResponse.ts
```

Each module follows `route` -> `controller` -> `service`. File names use `module.layer.ts` in a-z order (`controller`, `interface`, `route`, `service`, `validation`). SQL uses parameterized values (`$1`, `$2`).

## Setup

### 1. Clone and install

```bash
git clone https://github.com/yourusername/eventhive-api.git
cd eventhive-api
npm install
```

### 2. Environment variables

Copy `.env.example` to `.env` and fill in your values:

```env
PORT=5000
DATABASE_URL=postgresql://username:password@localhost:5432/eventhive
JWT_SECRET=replace_this_with_a_long_random_string
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

You can use NeonDB, Supabase or Aiven for PostgreSQL. Paste the connection string into `DATABASE_URL`.

Tables are created automatically when the server starts. You can also run `schema.sql` manually.

### 3. Run locally

```bash
npm run dev
```

Server runs on `http://localhost:5000`.

### 4. Production build

```bash
npm run build
npm start
```

## Deploy

1. Push this repo to GitHub.
2. Create a PostgreSQL database on NeonDB / Supabase / Aiven.
3. Deploy the backend on Render / Railway / Vercel.
4. Set the same env variables on the host.

### Vercel

Add these **Environment Variables** in the Vercel project (Production + Preview):

- `DATABASE_URL`
- `JWT_SECRET`
- `JWT_EXPIRES_IN` (`7d`)
- `NODE_ENV` (`production`)

The live URL **must be public**. In the Vercel dashboard:

1. Open the project → **Settings** → **Deployment Protection**
2. Turn **Vercel Authentication** off
3. Save, then open the production URL in an incognito window

If the preview URL asks you to log in to Vercel, protection is still on and assignment tests will fail.

### Render

- **Build command:** `npm install && npm run build`
- **Start command:** `npm start`

## Auth notes

- JWT payload: `{ id, role }`
- Protected routes read the token from `Authorization: Bearer <token>` or `Authorization: <token>`
- Missing / invalid / expired token = `401`
- Logged in but wrong permission = `403`
- For routes with `:id`, the code checks if the resource exists first (`404`), then ownership (`403`)

## API endpoints

Base URL (local): `http://localhost:5000`

All JSON keys use `snake_case`.

Success shape:

```json
{
  "success": true,
  "message": "Operation description",
  "data": {}
}
```

Error shape:

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }]
}
```

---

### Auth

#### 1. Signup

- `POST /api/v1/auth/signup`
- Access: Public
- `role` is optional. Default is `attendee`. Allowed values: `attendee`, `organizer`.

Request:

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

Success `201`:

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer",
    "created_at": "2026-11-15T09:00:00.000Z",
    "updated_at": "2026-11-15T09:00:00.000Z"
  }
}
```

Errors: `400` validation, `409` email already registered

#### 2. Login

- `POST /api/v1/auth/login`
- Access: Public

Request:

```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

Success `200`:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer"
    }
  }
}
```

Errors: `400` validation, `401` invalid email or password

---

### Events

#### 3. Create event

- `POST /api/v1/events`
- Access: Organizer only
- Header: `Authorization: Bearer <JWT_TOKEN>`
- `organizer_id` is taken from the token, not from the body
- `available_seats` starts equal to `total_seats`

Request:

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```

Success `201`:

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

Errors: `400` validation, `401` token, `403` not an organizer

#### 4. Get all events

- `GET /api/v1/events`
- Optional search: `GET /api/v1/events?search=TypeScript`
- Access: Public
- Search is case-insensitive and matches `title` or `description`
- Newest events first
- Empty list still returns `200` with `"data": []`

Success `200`:

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": []
}
```

#### 5. Get single event

- `GET /api/v1/events/:id`
- Access: Public
- Response includes `organizer` (`id`, `name`, `email`)

Errors: `400` invalid id, `404` event not found

#### 6. Update event

- `PATCH /api/v1/events/:id`
- Access: The organizer who created the event
- Updatable fields: `title`, `description`, `category`, `date`, `location`, `total_seats`, `price`
- At least one field is required
- If `total_seats` is updated, `available_seats = new_total_seats - confirmed tickets sold`
- If the new total is lower than tickets already sold, response is `400`
- Changing `price` only affects future bookings

Errors: `400` validation / seats too low, `401`, `403` not the owner, `404` event not found

#### 7. Delete event

- `DELETE /api/v1/events/:id`
- Access: The organizer who created the event
- If the event has any `confirmed` bookings, delete is blocked with `400`
- Cancelled bookings are removed with the event (cascade)

Success `200`:

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

---

### Bookings

#### 8. Book tickets

- `POST /api/v1/bookings`
- Access: Logged in attendee or organizer
- Organizers cannot book their own events (`403`)

Request:

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

Rules:

1. Event must exist (`404`)
2. Cannot book own event (`403`)
3. Event date cannot be in the past (`400`)
4. Need enough `available_seats` (`400`)
5. `total_price = event.price * tickets_booked`
6. Seats are reduced and booking is saved as `confirmed`

Success `201` message: `Tickets booked successfully`

#### 9. Get my bookings

- `GET /api/v1/bookings`
- Access: Logged in user
- Returns only that user's bookings, newest first
- Empty list still returns `200` with `"data": []`

Each item includes a nested `event` object: `id`, `title`, `date`, `location`.

#### 10. Cancel booking

- `PATCH /api/v1/bookings/:id/cancel`
- Access: The user who made the booking

Rules:

1. Booking must exist (`404`), otherwise ownership check (`403`)
2. Already cancelled = `409`
3. Cannot cancel after the event date (`400`)
4. Status becomes `cancelled` and seats are added back

Success `200` message: `Booking cancelled successfully`

---

## HTTP status codes

| Code | When |
| :--- | :--- |
| 200 | GET / PATCH / DELETE success |
| 201 | Resource created |
| 400 | Validation, sold out, event already passed, cannot delete because of confirmed bookings |
| 401 | Missing or invalid token, wrong login |
| 403 | Wrong role or not the owner |
| 404 | Event / booking not found |
| 409 | Duplicate email or booking already cancelled |
| 500 | Unexpected server error |

## Interview questions (answer any 2)

1. JWT authentication flow
2. Role-based authorization
3. SQL injection and parameterized queries
4. Database connection pooling (`pg.Pool`)
5. Centralized error handling

Record 2 answers (2–4 minutes each), landscape video, face visible. Upload to Google Drive (anyone with the link) or YouTube unlisted, then paste the link at the top of this README.
