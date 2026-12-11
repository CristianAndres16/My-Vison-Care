# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## Backend

The Express API is in `server/` and runs separately from the Vite frontend.
To start it locally:

```powershell
cd server
npm install
Copy-Item .env.example .env
npm run dev
```

Check `http://localhost:3000/api/health` for the API status.

## Frontend routes

- `/` displays the public landing page.
- `/login` displays the Supabase login screen.
- `/panel` displays the protected administrative panel.

The frontend uses a small route switch built with React and the browser History
API, so no additional router dependency is required. `vercel.json` rewrites
React routes to `index.html` so direct links and page reloads keep working.

For production, configure `FRONTEND_ORIGIN` on the API deployment with the
frontend's exact origin, such as `https://my-vision-care.vercel.app`.

The frontend login needs its own local environment file. From the repository
root, copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL`,
`VITE_SUPABASE_PUBLISHABLE_KEY`, and `VITE_API_URL`. Use the same project URL
and publishable key configured in `server/.env`; set the API URL to
`http://localhost:3000` for local development. Vite exposes `VITE_` variables
to the browser, so only use the publishable key there, never a secret key.

Run `npm run dev` from the repository root in a second terminal to start the
frontend. The login screen uses Supabase Auth and validates its access token
with `GET /api/auth/me`.

The initial Supabase schema is in `server/database/schema.sql`. It enables Row
Level Security and associates records with the authenticated optometrist. The
API validates Supabase access tokens at `GET /api/auth/me`. Set `SUPABASE_URL`
and `SUPABASE_PUBLISHABLE_KEY` in `server/.env` using the values from the
Supabase project settings. The middleware attaches a Supabase client
configured with that user's token so database requests are checked by Row Level
Security. Do not use a `service_role` key.

Patient endpoints are protected by authentication:

- `GET /api/pacientes?page=1&pageSize=50` lists active patients with pagination.
- `GET /api/pacientes?incluirArchivados=true` lists archived patients.
- `GET /api/pacientes/:id` retrieves an active patient.
- `POST /api/pacientes` creates a patient.
- `PATCH /api/pacientes/:id` updates patient fields.
- `DELETE /api/pacientes/:id` archives a patient without deleting it or its
  clinical history.
- `POST /api/pacientes/:id/restaurar` restores an archived patient.

Clinical history endpoints are also protected:

- `GET /api/historias?page=1&pageSize=50` lists active histories with their
  patient and CIE-10 diagnoses.
- `GET /api/historias/:id` retrieves an active history.
- `POST /api/historias` creates a history and its patient when needed.
- `PATCH /api/historias/:id` updates a history and its patient.
- `DELETE /api/historias/:id` archives a history without physically deleting it.
- `POST /api/historias/:id/restaurar` restores an archived history.

Saving a history calls the `guardar_historia_clinica` database function. The
patient, history, and diagnoses are saved in one database transaction under the
authenticated user's Row Level Security policies.

For an existing project where the initial schema and patient archive migration
were already applied, run
`server/database/migrations/002_historias_clinicas_api.sql` once in the
Supabase SQL Editor. This adds history archiving and the atomic save function.

For an existing project that already applied migration 002, run
`server/database/migrations/003_demo_lectura_lateralidad.sql` once in the
Supabase SQL Editor. It adds diagnosis laterality and prevents demo users from
writing patient, history, and diagnosis records.

## Read-only demo account

Create a separate user in Supabase Authentication for the demonstration. Sign
in with that account and create only fictional patient and examination data.
The existing Row Level Security rules keep those records isolated from the
optometrist's account.

After adding the demo data, set this user's `app_metadata.access_mode` to
`demo_read_only` in the Supabase SQL Editor, replacing the email with the demo
account's email:

```sql
update auth.users
set raw_app_meta_data =
  coalesce(raw_app_meta_data, '{}'::jsonb)
  || '{"access_mode":"demo_read_only"}'::jsonb
where email = 'demo@example.com';
```

Sign out and sign back in to enable read-only mode. The interface then allows
viewing and printing but hides create, edit, and archive actions. The API and
database policies also reject writes for this account. Share only the
demonstration account credentials, never the optometrist's account. Do not use
real patient information in the demo.

The frontend now loads and saves clinical histories through the API. Records
previously stored in browser `localStorage` are not uploaded or deleted
automatically; review them before clearing browser data. This integration is
for development and testing. Do not enter real patient data until deployment,
access controls, backups, privacy requirements, and security have been
reviewed.
