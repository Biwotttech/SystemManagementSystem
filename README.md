# Iten Boys High School – Student Management System (Web Edition)

**Prepared from:** the supplied `SchoolSMS_Code(1).zip` Visual Basic 6.0 project  
**Original author:** Kelvin Biwott Mutai (2026)  
**School identity:** Iten Boys High School

## What this conversion contains

This is a modern, responsive browser-based rebuild of the VB6 application's school workflows and data model. It preserves the main modules and the key school-specific values found in the supplied source:

- Login and the three roles: Administrator, Teacher and Finance
- Students, parents/guardians and teachers
- Examinations, subject marks and the supplied KCSE grade/points scale
- Attendance statuses: Present, Absent, Late and Excused
- Fee payments, receipts and fee structures by form, term and year
- Reports: class list, merit list, report-card data, attendance summary, fee statements and fee balances
- User account administration, JSON backup/restore and CSV export
- The 12 subjects and 12 grade thresholds seeded in `modSetup.bas`

## Run locally

1. Extract this folder.
2. Open `index.html` in a modern browser, or run a local static server from this folder (for example `python -m http.server 8000`) and visit `http://localhost:8000`.
3. Demonstration login: **admin** / **Admin@2026**.
4. Add a parent first, then add students because the original data model requires each student to be linked to a parent.
5. Create an examination before entering examination results.

## Deploy the static interface to Vercel

1. Push the contents of this folder to a GitHub repository.
2. In Vercel choose **Add New → Project**, import that repository, and use the **Other** framework preset.
3. Leave the build command empty and set the output directory to `.` (root), if Vercel asks for it.
4. Deploy. The `index.html` file is the entry page.

## Important: current data and production readiness

The current browser build is a **functional front-end demonstration**. It stores its records in the browser's `localStorage`; records do not automatically sync between computers, browsers or staff accounts. The demonstration login is not production authentication. Do not enter real student personal information or use this build as the school's live system yet.

The original VB6 application uses a local Microsoft Access `SchoolDB.mdb` file and is explicitly a single-computer/single-user design in its setup guide. Vercel cannot run VB6 or open that Access database as a live server database. For a real multi-user online deployment, the next implementation step is to connect the interface to a hosted PostgreSQL service such as Supabase, use Supabase Auth, and enforce permissions on the server. The included `supabase/schema.sql` is the PostgreSQL starting schema and row-level-security policy set adapted from the VB6 table definitions. It is not yet wired into the browser interface.

### Supabase setup outline

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the Supabase SQL Editor.
3. Create staff users through Supabase Auth; create a matching `profiles` row for each user's auth UUID and assign the approved role. Do not expose the Supabase service-role key in browser code.
4. Implement the Supabase client/data layer and replace the localStorage data functions before using real school data. Test every role and RLS policy with separate accounts.
5. Configure only the Supabase project URL and public anon key as Vercel environment variables when the integration is added. Keep privileged keys server-side.

## Source mapping and notes

The web build's schema follows the VB6 `modSetup.bas` tables: Users, Parents, Students, Teachers, Subjects, TeacherSubjects, Exams, Results, GradeScale, Attendance, FeeStructure and Fees. The browser UI includes the school workflows identified in the supplied `.frm` files and reports described in `modReports.bas`.

Some implementation details are intentionally not represented as a one-to-one port: VB6 forms and event handlers are rebuilt as web pages and browser interactions; the Access database is replaced in the hosted design by PostgreSQL; and the original username-salted SHA-256 password scheme is not reused for a live online login. Online authentication should use a maintained identity provider and server-enforced authorization.

## Files

- `index.html` – application shell and login page
- `styles.css` – responsive navy, gold and light-grey design
- `app.js` – browser demonstration workflows and local data storage
- `supabase/schema.sql` – PostgreSQL schema, starter reference data and RLS policies
