# The Dutch Club Sydney — MVP Prototype

A working demo of the Events feature: a committee member logs into a Dashboard,
adds/edits/deletes an event once, and it appears automatically on the Home
page and the Events page. Backed by a real Postgres database on Vercel.

## What's in this folder

- `index.html` — the whole site (Home, Events, Committee Login, Dashboard).
- `api/events.js` — a serverless function that reads/writes events in Postgres.
  It also auto-creates the `events` table and seeds 3 demo events the first
  time it runs — you don't need to touch SQL yourself.
- `sql/schema.sql` — the table structure, for reference only.
- `package.json` — the one dependency (`@vercel/postgres`).

## Deploy it (about 5 minutes)

**1. Install the Vercel CLI** (only needed once, on your machine):
```
npm install -g vercel
```

**2. From inside this folder, log in and deploy:**
```
vercel login
vercel
```
Accept the defaults when asked (link to a new project, no framework —
it auto-detects the static file + the `/api` function).

**3. Attach a Postgres database (one-time, in the Vercel dashboard):**
- Open the project on vercel.com → **Storage** tab → **Create Database** → **Postgres**.
- Follow the prompts, then click **Connect** to link it to this project.
- This automatically adds the database connection details as environment
  variables — you don't need to create or paste any `.env` values yourself.

**4. Redeploy once so the function picks up the new database connection:**
```
vercel --prod
```

**5. Open the URL Vercel gives you.** The first time the site loads (or the
first time anyone hits the Dashboard), the API will automatically create the
`events` table and add 3 sample events if the table is empty.

## Trying it out

- Go to **Committee Login** (top right) → sign in with any name and the code
  `gezellig2026` → you're in the **Dashboard**.
- Add, edit, or delete an event there.
- Go back to **Home** or **Events** — the change is already live, because
  everything reads from the same database.

## Known limitations (this is a prototype, not a production build)

- **Login is a single shared passcode**, not individual accounts — fine for
  showing the committee how the workflow feels, not for actually running
  the club day-to-day.
- **History, Club House Hire, Shop, Menus, and Board Members** are
  placeholder pages. They're meant to be rebuilt later using this same
  pattern (one dashboard, one source of truth, live everywhere).
- No image uploads yet — events are text-only (title, date, time, location,
  description, members-only flag).
