# MoodMesh Backend

Supabase-backed API for anonymous mood check-ins and counselor analytics.

## 1. Install

```bash
bun install
```

## 2. Configure Environment

1. Copy `.env.example` to `.env`
2. Fill `SUPABASE_SERVICE_ROLE_KEY`

```bash
cp .env.example .env
```

## 3. Create DB Schema in Supabase

Open Supabase SQL Editor and run:

- `supabase/schema.sql`

## 3.1 Configure Counselor Auth (Required)

Create counselor users in Supabase:

1. Open Supabase Dashboard -> Authentication -> Users
2. Create user accounts for counselors (email/password)
3. Optional: add allowed counselor emails in backend `.env`:

```env
COUNSELOR_EMAIL_ALLOWLIST=counselor1@college.edu,counselor2@college.edu
```

## 4. Run API

```bash
bun run dev
```

Server runs on `http://localhost:5000`.

## API Endpoints

- `GET /health` - verifies Supabase connection
- `GET /api/dashboard` - daily moods, batch cards, hostel chart, active alerts (auth required)
- `GET /api/alerts` - active alert list (auth required)
- `GET /api/insight?batch=SY%20BTech` - trend + keyword frequency for one batch (auth required)
- `POST /api/checkins` - submit one anonymous check-in
- `GET /api/options` - public dynamic check-in options (batches/hostels)
- `GET /api/metadata` - available batches and hostels from data (auth required)
- `GET /api/checkins` - list check-ins (auth required)
- `GET /api/checkins/:id` - get one check-in (auth required)
- `PATCH /api/checkins/:id` - update check-in fields (auth required)
- `DELETE /api/checkins/:id` - delete one check-in (auth required)

## Check-in Payload

```json
{
  "mood": 3,
  "batch": "SY BTech",
  "hostel": "Hostel B (Boys)",
  "note": "feeling stress due to exams",
  "sessionToken": "anon_a1b2c3d4"
}
```

## Privacy Notes

- Raw note text is never stored.
- Only extracted keywords are stored in `note_keywords`.
- Session token is hashed with SHA-256 before persistence.
- No name/email/phone fields exist in schema.

## Auth Model

- Students: no login for check-in submission.
- Counselors: Supabase Auth login required for analytics routes.
- Backend verifies bearer JWT with Supabase before serving protected data.

## CORS Notes

- Localhost origins are allowed on any port for development (`http://localhost:*`, `http://127.0.0.1:*`).
- For production, set `CORS_ORIGIN` in `.env` to explicit trusted origins.
