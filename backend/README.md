# Campus Tours Backend (demo)

Lightweight Express API that backs the registration frontend. Data is stored in memory for now; swap in a database later.

## Run
```bash
cd backend
npm install
npm run dev   # or: npm start
# server listens on http://localhost:4000
```

## Endpoints (no auth)
- `GET /health` — liveness probe.
- `GET /settings` — max tickets, thresholds.
- `PATCH /settings` — `{ maxTicketsPerStudent, fillingFastThreshold, announcement }` (threshold accepts percent or fraction).
- `GET /tours` — list tours with status/remaining.
- `GET /tours/:id` — single tour.
- `POST /tours` — `{ name, startTime, endTime, capacity }`.
- `PATCH /tours/:id` — update fields (`name`, `startTime`, `endTime`, `capacity`, `paused`, `canceled`).
- `POST /tours/:id/override-capacity` — `{ capacity }`.
- `POST /tours/:id/pause` — pause a tour.
- `POST /tours/:id/resume` — resume a tour.
- `POST /tours/:id/cancel` — cancel a tour.
- `POST /tours/:id/uncancel` — uncancel a tour.
- `GET /students?q=` — search by name/email/studentId.
- `POST /students` — `{ name, email, studentId }` create or return existing by email.
- `GET /registrations?tourId=` — list registrations with student + tour details.
- `POST /registrations` — `{ tourId, studentId? }` or `{ tourId, student: { name, email, studentId } }`; enforces capacity and per-student tour limit.
- Each student can register for up to 2 tours (enforced in-memory).
- `PATCH /registrations/:id/checkin` — toggle check-in and update tour counts.

## Notes
- All data is in-memory and resets on restart; replace with a DB + transactions for real capacity enforcement.
- No auth/roles per request; add middleware when needed.
- Status values align with the frontend (`available`, `filling-fast`, `almost-full`, `full`, `paused`).
