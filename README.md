# TicketPulse

TicketPulse is a MERN event discovery and ticket-booking app. The main app URL is `http://localhost:3000`. Port `5173` is optional and is available only while Vite's development server is running.

## Requirements

- Node.js 20.19 or later
- MongoDB Atlas or a local MongoDB instance

## Quick Start After GitHub Clone

Run these commands from the repository root. In Windows PowerShell, use `Copy-Item` for the environment-file copy; in macOS/Linux/Git Bash, use `cp`.

```powershell
cd server
npm install
Copy-Item .env.example .env
```

Or, in macOS/Linux/Git Bash:

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env` and set `MONGO_URI` to your MongoDB connection string and `JWT_SECRET` to a long, unique secret. Then, from `server/`, seed sample data and start the API with Nodemon:

```bash
npm run seed
npm start
```

The root URL serves the built client when available. API metadata is at `http://localhost:3000/api`, and database health is at `http://localhost:3000/api/health`.

### Optional: run the client with Vite

If you want Vite hot reload, first keep the backend running on port `3000`, then open a second terminal at the repository root and run:

```bash
cd client
npm install
npm run dev
```

Vite prints its local URL when it starts; with the checked-in config, open `http://localhost:5173`. If `npm run dev` is not running, nothing will be served on port `5173`. The client sends API requests to `http://localhost:3000/api`.

To serve the client build from Express instead, build it once:

```bash
cd client
npm install
npm run build
```

Then open `http://localhost:3000` while the server is running. This is the normal way to use the frontend without keeping a separate Vite process running.

### Environment variables

`server/.env.example` lists the required settings:

```env
PORT=3000
MONGO_URI=
JWT_SECRET=
JWT_EXPIRES_IN=7d
```

Keep `.env` files private; only `.env.example` belongs in source control.

## Seeded development accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@ticketpulse.com` | `admin123` |
| User | `user@ticketpulse.com` | `user123` |

These are development credentials only. Do not use them in a public or production deployment. The seed command adds missing sample records and preserves existing records.

## API reference

Send JSON request bodies with `Content-Type: application/json`. For protected routes, use `Authorization: Bearer <token>`. Registration and login return a token; registration always creates a regular user.

| Method | Endpoint | Access | Success | Common error statuses |
|---|---|---|---:|---|
| GET | `/` | Public; serves built client | 200 HTML | 503 if the client build is missing |
| GET | `/api` | Public; API metadata | 200 | — |
| GET | `/api/health` | Public | 200 | — |
| POST | `/api/auth/register` | Public | 201 | 400 invalid input; 409 duplicate email |
| POST | `/api/auth/login` | Public | 200 | 400 missing credentials; 401 invalid credentials |
| GET | `/api/auth/me` | Signed in | 200 | 401 missing/invalid token or deleted account |
| PUT | `/api/auth/me` | Signed in | 200 | 400 invalid name; 401 unauthorized |
| PUT | `/api/auth/change-password` | Signed in | 200 | 400 short new password; 401 wrong current password |
| GET | `/api/auth/users?role=user` | Admin | 200 | 400 invalid role; 401 unauthorized; 403 forbidden |
| GET | `/api/events` | Public | 200 | 400 invalid query |
| GET | `/api/events/:id` | Public | 200 | 400 invalid ID; 404 not found |
| POST | `/api/events` | Admin | 201 | 400 validation error; 401 unauthorized; 403 forbidden |
| PUT | `/api/events/:id` | Admin | 200 | 400 invalid ID/data; 401 unauthorized; 403 forbidden; 404 not found |
| DELETE | `/api/events/:id` | Admin | 200 | 400 invalid ID; 401 unauthorized; 403 forbidden; 404 not found |
| POST | `/api/bookings` | Signed in | 201 | 400 invalid items/quantity or insufficient seats; 401 unauthorized; 404 event not found |
| GET | `/api/bookings/my` | Signed in | 200 | 401 unauthorized |
| GET | `/api/bookings/code/:ticketCode` | Owner or admin | 200 | 401 unauthorized; 403 not owner; 404 not found |
| GET | `/api/bookings/stats` | Admin | 200 | 401 unauthorized; 403 forbidden |
| GET | `/api/bookings` | Admin | 200 | 401 unauthorized; 403 forbidden |
| GET | `/api/bookings/:id` | Owner or admin | 200 | 400 invalid ID; 401 unauthorized; 403 not owner; 404 not found |
| PATCH | `/api/bookings/:id/cancel` | Owner or admin | 200 | 400 already cancelled/checked in; 401 unauthorized; 403 not owner; 404 not found |
| PATCH | `/api/bookings/:id/status` | Admin | 200 | 400 invalid transition/status; 401 unauthorized; 403 forbidden; 404 not found |

`GET /api/events` supports `search`, `city`, `category`, `minPrice`, `maxPrice`, `availableOnly=true`, `upcomingOnly=true`, `sort` (`price_asc`, `price_desc`, `date_asc`, `date_desc`), `page`, and `limit`. Paginated responses keep `data` as the event array and include pagination details in `meta`.

Booking items use `{ "eventId": "<event id>", "quantity": 1 }`. The server uses current event prices to calculate totals and reserves seats atomically.

## Postman / Newman tests

Import the canonical files:

- `postman/TicketPulse.postman_collection.json`
- `postman/TicketPulse.postman_environment.json`

Select the `TicketPulse Local` environment. Run the folders in order; scripts save the generated tokens and IDs as environment variables. The suite covers health/root responses, authentication, event search and validation, booking and seat lifecycle, RBAC/admin CRUD, security edge cases, cleanup verification, and the added profile/analytics/status endpoints.

Run the suite from `server/`:

```bash
npm run test:api
```

The scripts are also available as `npm run dev` (Nodemon) and `npm run start:prod` (plain Node).
