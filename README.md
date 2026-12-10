# Iten Boys High School Student Management System

HTML, CSS and JavaScript school management interface connected to Supabase.

## Supabase setup
- The database schema is in `supabase/schema.sql`. It should be applied once. If it has already succeeded in your project, do not run it again.
- `supabase-config.js` contains the Project URL and frontend Publishable key. Never put a Supabase Secret/service-role key in this file.
- `supabase-config.js` is ignored by Git. Keep a local copy. For a fresh clone, copy `supabase-config.example.js` to `supabase-config.js` and enter the project URL and Publishable key.
- Create staff authentication accounts in Supabase Dashboard > Authentication > Users. Then create a matching row in `public.profiles` using the Auth user's UUID, username, and role (`Administrator`, `Teacher`, or `Finance`). Secure Auth user creation requires a trusted server-side process and is not performed by this browser app.

## Run locally
Open `index.html` through a local static web server such as VS Code Live Server. Supabase JS v2 is loaded from jsDelivr, so an internet connection is required.

## Deploy
Deploy the static project to Vercel. Ensure `supabase-config.js` is included in the deployment output. Do not publish a Secret key.

## Security and limitations
Database access is enforced by Row Level Security policies in `supabase/schema.sql`. Test with separate staff accounts and non-sensitive sample records before production use. The User Accounts page edits existing profiles only; create Auth users in Supabase Dashboard. JSON backup exports loaded records and is not a database restore tool.
