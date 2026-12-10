# CorpRovia — Corporate Transportation Management Demo

One responsive React web app with three role-based experiences (Admin, Driver, Employee), backed by a domain-complete PostgreSQL schema designed for Supabase.

## Repository layout

```
apps/web/            React + TypeScript + Vite + Tailwind frontend
supabase/
  migrations/0001_schema.sql   Full database schema, enums, RLS, realtime
  migrations/0002_seed.sql     Fictional demo data (NovaCorp Technologies, Pune)
```

## Run the frontend

```bash
cd apps/web
npm install
npm run dev
```

The app currently runs against a built-in mock data layer (localStorage-backed) so the
full demo workflow works with zero configuration:

1. Pick a role on the login screen (Admin / Dispatcher / Driver / Employee).
2. Driver: start today's assigned bus trip — the vehicle begins moving (simulated GPS).
3. Admin: watch the live map, review the roster, and handle cab requests.
4. Employee: search bus routes by stop/area, submit a cab request, track assignment.
5. Driver: receive the cab assignment and walk it through to completion.
6. Admin: see the completed trip in Reports and export CSV.

Reset the demo any time from the browser console: `localStorage.clear()`.

## Connect Supabase (when credentials are available)

1. Create a Supabase project.
2. Run `supabase/migrations/0001_schema.sql` in the SQL editor (or `supabase db push`).
3. Run `supabase/migrations/0002_seed.sql` to load demo data.
4. Add to `apps/web/.env`:
   ```
   VITE_SUPABASE_URL=https://<ref>.supabase.co
   VITE_SUPABASE_ANON_KEY=<anon key>
   ```

The schema enforces organization isolation with Row Level Security from day one:
`is_org_member()` / `has_org_role()` helpers scope every table to the caller's
organization, drivers can only update their own active trips, and employees see
only their own cab requests.

## Scope notes (per product blueprint)

- GPS in the demo is simulated along route geometry and always labeled as such.
- No passenger QR/boarding check-in, per scope decision.
- Production background tracking requires a native driver app; see blueprint §3.2.
