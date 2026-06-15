# Music Events API

Express REST API for managing music events and their associated tickets, backed by PostgreSQL.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy environment variables:

```bash
cp .env.example .env
```

3. Start PostgreSQL (via Docker):

```bash
docker compose up -d
```

4. Run database migrations:

```bash
npm run db:migrate
```

5. Start the server:

```bash
npm run dev
```

The API runs at `http://localhost:3000`.

## Data Model

### User

| Field | Type | Description |
|-------|------|-------------|
| `first_name` | string | User's first name |
| `last_name` | string | User's last name |
| `email` | string | Unique email address |

### Event

| Field | Type | Description |
|-------|------|-------------|
| `name` | string | Event title |
| `location` | string | Venue or address |
| `event_at` | datetime | Event date and time in local timezone (ISO 8601, e.g. `2026-07-15T20:00:00`) |
| `website_link` | string | Event website URL |
| `spotify_link` | string | Spotify artist/playlist URL |

### Ticket (one-to-many with Event)

| Field | Type | Description |
|-------|------|-------------|
| `event_id` | integer | Parent event |
| `owner_id` | integer | User who purchased the ticket |
| `holder_id` | integer | User attending the event |
| `cost` | number | Ticket price |
| `has_paid` | boolean | Payment status |

## API Endpoints

### Users

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/users` | List all users |
| `GET` | `/api/users/:id` | Get a single user |
| `POST` | `/api/users` | Create user |
| `POST` | `/api/users/bulk` | Create multiple users |
| `PATCH` | `/api/users/:id` | Update user |
| `DELETE` | `/api/users/:id` | Delete user |

### Events

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/events` | List all events (optional `?event_on_or_after=YYYY-MM-DD` returns events on or after that date) |
| `GET` | `/api/events/:id` | Get event with nested tickets |
| `POST` | `/api/events` | Create event |
| `POST` | `/api/events/bulk` | Create multiple events |
| `PATCH` | `/api/events/:id` | Update event |
| `DELETE` | `/api/events/:id` | Delete event (cascades tickets) |

### Tickets

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/events/:eventId/tickets` | List tickets for an event |
| `POST` | `/api/events/:eventId/tickets` | Create ticket for an event |
| `POST` | `/api/tickets/bulk` | Create multiple tickets |
| `GET` | `/api/tickets/:id` | Get a single ticket |
| `PATCH` | `/api/tickets/:id` | Update a ticket |
| `DELETE` | `/api/tickets/:id` | Delete a ticket |

## Example Requests

Create a user:

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Alice",
    "last_name": "Smith",
    "email": "alice@example.com"
  }'
```

Create an event:

```bash
curl -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Summer Jazz Night",
    "location": "Blue Note, New York",
    "event_at": "2026-08-20T19:30:00",
    "website_link": "https://example.com/jazz-night",
    "spotify_link": "https://open.spotify.com/artist/example"
  }'
```

Create a ticket for event `1` (owner and holder must reference existing user IDs):

```bash
curl -X POST http://localhost:3000/api/events/1/tickets \
  -H "Content-Type: application/json" \
  -d '{
    "owner_id": 1,
    "holder_id": 1,
    "cost": 45.00,
    "has_paid": true
  }'
```

Bulk create users:

```bash
curl -X POST http://localhost:3000/api/users/bulk \
  -H "Content-Type: application/json" \
  -d '{
    "users": [
      { "first_name": "Alice", "last_name": "Smith", "email": "alice@example.com" },
      { "first_name": "Bob", "last_name": "Jones", "email": "bob@example.com" }
    ]
  }'
```

Bulk create events:

```bash
curl -X POST http://localhost:3000/api/events/bulk \
  -H "Content-Type: application/json" \
  -d '{
    "events": [
      {
        "name": "Summer Jazz Night",
        "location": "Blue Note, New York",
        "event_at": "2026-08-20T19:30:00"
      },
      {
        "name": "Indie Rock Fest",
        "location": "Brooklyn Bowl",
        "event_at": "2026-09-05T18:00:00"
      }
    ]
  }'
```

Bulk create tickets:

```bash
curl -X POST http://localhost:3000/api/tickets/bulk \
  -H "Content-Type: application/json" \
  -d '{
    "tickets": [
      { "event_id": 1, "owner_id": 1, "holder_id": 1, "cost": 45.00, "has_paid": true },
      { "event_id": 1, "owner_id": 2, "holder_id": 2, "cost": 45.00, "has_paid": false }
    ]
  }'
```

Bulk endpoints validate every item before inserting. If any item is invalid, the request fails with per-index error details and nothing is created. Valid requests run in a single database transaction (all-or-nothing).
