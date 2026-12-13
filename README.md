# Uptime Monitor

A small MERN app that watches websites and APIs, opens an incident automatically when one goes down, and resolves it when it recovers. It also reports uptime %, average response time and MTTR.

**Problem it solves:** teams find out a service is down from users, not from tooling. This app pings services on an interval, filters out one-off blips with a failure threshold, and tracks each outage as an incident with a timeline.

## Features

- Add and delete monitored services from the UI (name, URL, check interval, failure threshold); update them through the API (`PUT /api/services/:id`)
- Background worker pings each active service when it is due
- A service is marked **down** only after N consecutive failures, so one blip doesn't trigger an alert
- Incidents open automatically at the threshold, with no duplicates, and **auto-resolve** on recovery
- Incident workflow: `open → acknowledged → resolved`, with a timeline and manual notes
- Stats: uptime %, average response time (successful checks only) and MTTR
- Dashboard and Incidents pages that refresh every 10 seconds
- Input validation and consistent JSON error responses

## Tech stack

MongoDB (Atlas) · Express.js · React (Vite) · Node.js 22 · Mongoose · axios · express-validator · Jest + Supertest · react-router-dom

## Architecture

```
React client ──HTTP──► Express API ──► MongoDB
                           ▲
                 Worker (setInterval, in-process)
                 pings services → saves Checks → opens/resolves Incidents
```

```
server/
├── server.js              # connects DB, starts API and worker
├── src/
│   ├── app.js             # Express app (no listen, so tests can import it)
│   ├── config/            # DB connection
│   ├── models/            # Service, Check, Incident
│   ├── controllers/       # service, incident, stats
│   ├── routes/
│   ├── middleware/        # validators, error handler
│   └── services/          # checkService, recordCheck, incidentService, worker
└── tests/
client/
└── src/
    ├── api.js             # axios instance
    ├── hooks/usePolling.js
    └── pages/             # Dashboard, Incidents
```

**How a check flows:** every 10s the worker loads active services → keeps those that are due → `checkService` pings (5s timeout, never throws) → `recordCheck` saves the result and updates `status` / `consecutiveFailures` → `handleIncident` opens an incident if the service is `down` and none is unresolved, or resolves it if the service is up again.

## Setup

**Prerequisites:** Node 18+ and a MongoDB Atlas cluster (or local MongoDB).

```bash
git clone <repo-url>
cd uptime-monitor

# server
cd server
npm install
cp .env.example .env     # then fill in the values

# client
cd ../client
npm install
cp .env.example .env
```

**server/.env**
```
PORT=5001
MONGO_URI=mongodb+srv://<user>:<password>@<host>/uptime-monitor
MONGO_URI_TEST=mongodb+srv://<user>:<password>@<host>/uptime-monitor-test
```

**client/.env**
```
VITE_API_URL=http://localhost:5001/api
```

> Port 5001 is used because macOS AirPlay Receiver occupies 5000.

## Running

```bash
# terminal 1
cd server && npm run dev

# terminal 2
cd client && npm run dev
```

Open http://localhost:5173. Add a working URL, and a broken one such as `http://localhost:9999`. After about 30 seconds an incident opens for the broken one. Change its URL to a working one and the incident resolves itself.

## API

| Method | Route | Description |
|---|---|---|
| POST | `/api/services` | Create a service |
| GET | `/api/services` | List services |
| GET | `/api/services/:id` | Get one |
| PUT | `/api/services/:id` | Update (whitelisted fields only) |
| DELETE | `/api/services/:id` | Delete, cascading to its checks and incidents |
| GET | `/api/incidents?status=` | List incidents, optional status filter |
| GET | `/api/incidents/:id` | Get one |
| PATCH | `/api/incidents/:id/acknowledge` | Acknowledge (409 if not open) |
| POST | `/api/incidents/:id/notes` | Add a timeline note |
| GET | `/api/stats?hours=24` | Uptime %, avg response time, MTTR |

Errors return `{ "message": "..." }` with 400 (validation or bad id), 404, or 409.

## Testing

```bash
cd server
npm test
```

Jest + Supertest run against a separate database (`MONGO_URI_TEST`), and the suite refuses to run if it matches `MONGO_URI`. Covered: service creation and validation, and the incident lifecycle (no incident below the threshold, exactly one at the threshold, no duplicates while down, resolved on recovery). Manual end-to-end checks covered all endpoints, bad ids, malformed JSON, protected fields and the cascade delete.

## Screenshots

![Dashboard](/Users/khushijain/Desktop/uptime-monitor/docs/Screenshot 2026-12-12 at 16.29.22.png)
![Open incident](/Users/khushijain/Desktop/uptime-monitor/docs/Screenshot 2026-12-12 at 16.30.37.png)
![Resolved incident](/Users/khushijain/Desktop/uptime-monitor/docs/Screenshot 2026-12-12 at 16.30.51.png)

## Known limitations

- Checks can run up to 10s late, because due-ness is evaluated once per worker tick.
- The worker runs inside the API process, so it supports a single instance only. Two instances would double-check services.
- Incident de-duplication relies on the single-instance worker. A unique partial index would enforce it at the database level.
- MTTR is calculated over all resolved incidents, while uptime and response time use the `hours` window.
- The `checks` collection grows without bound (no TTL or retention).
- Polling every 10s instead of websockets. No authentication.
- Tests empty collections rather than dropping the database, because the Atlas user lacks `dropDatabase`.

## AI development experience (Code0)

I used Code0 (through free OpenRouter models) in two ways. Early on it generated code. After reviewing what it produced, I switched to using it only as a commentator that explains my code, and I checked each explanation against the code and the data.

1. **Service API (generation).** I gave it a spec (CRUD, validation, central error handler, 404 handler, cascade delete) and reviewed its plan before it wrote code. *Verified:* ran curl checks for every endpoint and error case. *Found:* its create validator required `intervalSeconds` and `failureThreshold`, so requests without them failed, even though the schema has defaults. *Outcome:* fixed with `.optional()` and re-tested. [add any other changes you asked for]
2. **Checker and failure threshold (explanation).** It explained why one failure doesn't mark a service down. *Verified:* a script that ran four checks against a dead URL produced `unknown, unknown, down, down`, matching the explanation. *Outcome:* accurate but incomplete. It missed that 4xx/5xx responses don't throw and that success resets the counter.
3. **Incident de-duplication (explanation).** It explained why the code checks for an unresolved incident instead of the previous status. *Verified:* a test and a real run where one service failed 79 times produced a single incident. *Found:* it dropped the `service` filter when quoting the query, which would make one open incident block all others. The real code has the filter.
4. **Stats aggregation (explanation).** It walked through the pipeline stages. *Verified:* compared uptime %, average response time and MTTR against counts and an aggregation run in Atlas. *Found:* it gave the wrong reason for excluding failed checks from the response-time average. Failed checks do record a response time (about 1ms for refusals, about 5000ms for timeouts). They are excluded because they say nothing about how fast a working service responds.

Full log: [code0-log.md](code0-log.md)