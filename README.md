# Gouhary Academy — Full-Stack Website

Responsive academy website with a public site and a complete admin **content management system** at `/admin`.

| Layer    | Tech |
|----------|------|
| Frontend | React 18 + Vite 6, React Router 6, Tailwind CSS 4 |
| Backend  | Node.js 20+, Express 4 (REST, CORS, Helmet, rate-limiting), JWT, Nodemailer, Multer + Sharp |
| Database | PostgreSQL on **Neon** (or Supabase), via **Prisma 6** |

## What's included

**Public website**
- **Pages:** Home · Programs · **Upcoming classes** · Articles · About · Contact/Enroll
- **Courses:** schedules, start dates, an **Apply now** button (opens a Google Form) and an **Ask a question** button
- **About page:** teachers, plus achievements in four sections: **IELTS · TOEFL · Duolingo · Scholarship Recipients**. On Home the achievements appear as tabs.
- **Look and feel:** the Gouhary logo and brand colours (royal blue `#2a2d9c` and green `#0a9a44`), a light/dark mode toggle, and layouts for phone, tablet and desktop

**Admin (`/admin`)**
- **Sign-in:** the Super Admin uses the admin key; up to **4 Managers** sign in with email and password
- **Tabs:** Inquiries · Messages · Courses · Articles · Teachers · Achievements · Announcements · Academy info · Managers (Super Admin only)
- **Messaging:** email students (via SMTP) or open WhatsApp, with a full message history
- **Pictures:** upload them from your computer (they are resized, compressed and stored in the database), with a picture library for reusing uploads

> ⚠️ Text marked **`TODO(FB)`** in `backend/prisma/seed.js` is placeholder content. Replace it in **Admin → Academy info / Courses**, then set `VITE_SHOW_CONTENT_MARKERS=false` in `frontend/.env`.

## Project structure

```text
gouhary-academy/
├── frontend/                     # React app. Talks to the DB ONLY through the REST API
│   ├── public/favicon.svg
│   ├── src/
│   │   ├── components/           # Navbar (hamburger), Footer, ProgramCard, ContentMarker, …
│   │   ├── context/              # AcademyContext (shared GET /api/academy data)
│   │   ├── hooks/                # useApi, useDocumentTitle
│   │   ├── pages/                # Home, Programs, About, Contact, AdminInquiries, NotFound
│   │   ├── services/api.js       # All fetch calls (uses VITE_API_BASE_URL)
│   │   ├── App.jsx · main.jsx · index.css
│   ├── .env.example · index.html · package.json · vite.config.js
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma         # AcademyInfo, Announcement, Program, Inquiry
│   │   └── seed.js               # Placeholder academy data + 3 sample inquiries
│   ├── src/
│   │   ├── controllers/          # health, academy, program, inquiry
│   │   ├── db/prisma.js          # Single global PrismaClient
│   │   ├── middleware/           # adminAuth (x-admin-key), errorHandler
│   │   ├── routes/               # publicRoutes, adminRoutes
│   │   ├── utils/validateInquiry.js
│   │   ├── app.js                # Express app (CORS, helmet, routes)
│   │   └── server.js             # Entry point + graceful shutdown
│   ├── .env.example · package.json
└── README.md
```

## Architecture

```text
 Browser ──► React (Vite :5173)
               │  fetch  VITE_API_BASE_URL/api/*      (+ x-admin-key for /admin)
               ▼
            Express API (:5000) ── adminAuth ── controllers
               │  PrismaClient (one shared instance)
               │  DATABASE_URL  → pooled connection  (PgBouncer / Supavisor)
               ▼
            PostgreSQL (Supabase / Neon)
               ▲
   Prisma CLI ─┘  DIRECT_URL → direct connection (migrate + seed)
```

## API

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/health` | – | API + database check (`503` if DB unreachable) |
| GET | `/api/academy` | – | `{ academy, announcements }` |
| GET | `/api/programs` | – | `?category= &level= &status= &featured=true &q= &limit=` → `{ data, filters }` |
| GET | `/api/programs/:slug` | – | Single program |
| POST | `/api/inquiries` | – | Validated. Returns `201` (`422` with field errors). Rate-limited to 10 requests per 15 min per IP, with a honeypot field |
| GET | `/api/admin/inquiries` | 🔑 | `?status=ALL\|NEW\|CONTACTED\|ENROLLED\|ARCHIVED &q= &page= &pageSize=` (newest first) → `{ data, meta, counts }` |
| PATCH | `/api/admin/inquiries/:id` | 🔑 | Body `{ "status": "CONTACTED" }` |
| DELETE | `/api/admin/inquiries/:id` | 🔑 | `204 No Content` |

🔑 means the request needs the header `x-admin-key: <ADMIN_API_KEY>`.

---

## ☁️ Cloud database setup & running locally

### 1. Create a free PostgreSQL database

**Option A: Supabase**
1. Sign in at <https://supabase.com>, then click **New project**. Pick a region near your users and save the **database password**.
2. When the project is ready, click **Connect** (top bar) and open the **ORMs → Prisma** tab.

**Option B: Neon**
1. Sign in at <https://neon.tech> and click **Create project**.
2. On the project dashboard, click **Connect**.

### 2. Copy the pooled + direct connection strings and set the admin key

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:

| Variable | Supabase | Neon |
|----------|----------|------|
| `DATABASE_URL` (pooled, runtime) | Transaction pooler, port **6543**. Add `?pgbouncer=true&connection_limit=1&sslmode=require` | Connection string with **Connection pooling ON** (host contains `-pooler`). Add `?sslmode=require&pgbouncer=true` |
| `DIRECT_URL` (migrations/seed) | Session pooler or direct connection, port **5432**, `?sslmode=require` | Connection string with **pooling OFF** (no `-pooler`), `?sslmode=require` |
| `ADMIN_API_KEY` | A long random string. Generate one with: `node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"` | same |

If your password contains special characters (`@ # / ?` …), URL-encode them.

### 3. Install, migrate and seed

```bash
cd backend
npm install                       # also runs `prisma generate`
npx prisma migrate dev --name init
npx prisma db seed                # loads academy info, programs, announcements, 3 sample inquiries
```

You can run `npx prisma studio` to browse and edit the data in a GUI. This is the quickest way to swap in the real Facebook details. You can also edit `prisma/seed.js` and re-run the seed: academy info and programs are upserted, so this is safe.

### 4. Start the backend and frontend (two terminals)

```bash
# Terminal 1 — API on http://localhost:5000
cd backend
npm run dev
```

```bash
# Terminal 2 — React app on http://localhost:5173
cd frontend
cp .env.example .env              # VITE_API_BASE_URL=http://localhost:5000
npm install
npm run dev
```

**Test it:**
1. Open <http://localhost:5000/api/health>. It should show `"database": "connected"`.
2. Open <http://localhost:5173>, go to **Contact**, and submit an inquiry.
3. Open <http://localhost:5173/admin> and enter your `ADMIN_API_KEY`. Filter by status, search, change a status inline, and delete the test entry.
   The key is kept in `sessionStorage`, so it's cleared when the tab closes. **Log out** also clears it.

---

## Deploying (short version)

- **Backend:** Render, Railway or Fly.io. Set `DATABASE_URL`, `DIRECT_URL`, `ADMIN_API_KEY`, `JWT_SECRET`, the `SMTP_*` variables, `NODE_ENV=production`, and `CORS_ORIGIN=https://your-frontend-domain`. Build command: `npm install && npx prisma migrate deploy`. Start command: `npm start`.
- **Frontend:** Vercel or Netlify. Set `VITE_API_BASE_URL=https://your-api-domain`. Build command: `npm run build`, output folder: `dist`. Add an SPA rewrite (`/* → /index.html`) so `/admin` and other routes work on refresh.

## Customising with the real Gouhary Academy details

All of this is done in **`/admin`**, with no code:
1. **Academy info:** name, slogan, overview, mission, strengths, home-page numbers, phone, WhatsApp, address, social links and the main photo.
2. **Courses, Teachers, Achievements, Articles, Announcements:** add, edit or hide entries. Pictures are uploaded from your computer.
3. When everything has been replaced, set `VITE_SHOW_CONTENT_MARKERS=false` in `frontend/.env` to hide the 📌 placeholder tags.

These still need code: the **hero headline** (`frontend/src/pages/Home.jsx`), the **logo files** (`frontend/public/images/`) and the **colours** (`frontend/src/index.css`).

## Staff accounts, content & messaging

### Who can sign in at `/admin`
| Role | How they sign in | What they can do |
|---|---|---|
| **Super Admin** (1) | **Super Admin** tab, using `ADMIN_API_KEY` from `backend/.env` | Everything, including the **Managers** tab |
| **Managers** (up to 4) | **Manager** tab, using email and password (gets a JWT that lasts 12 h) | Everything except the Managers tab |

- The 4-manager limit is enforced by the API (`POST /api/admin/managers` returns `409` when it's full).
- Suspending a manager or resetting their password signs them out immediately (`tokenVersion`).
- Passwords are stored as bcrypt hashes and never returned by the API.

### Content tabs
Courses · Articles · Teachers (shown on About) · Achievements (About, plus Home if "Show on home page" is ticked) · Announcements · Academy info.

- **Upcoming classes:** give a course a **Next start date** to list it on `/upcoming`. Paste a **Google Form link** to show **Apply now**. To collect answers in a Sheet: open the form, go to **Responses → Link to Sheets**.
- **Achievement sections:** these are defined in `frontend/src/constants/achievementCategories.js`. Add or reorder lines there. Never change an existing `value`.
- **Pictures:** use **Upload from computer** on any picture field. Images are stored as WebP (max 1600 px) in the `media` table and served from `/api/media/:id`. The free Neon plan (0.5 GB) holds roughly 2,000–3,000 photos.

### Look & feel
- **Logo:** `frontend/public/images/logo-mark.png` (icon) and `logo-full.png` (full logo). The logo component is `frontend/src/components/Logo.jsx`.
- **Colours:** set in the `@theme` block of `frontend/src/index.css`. `ink-*` is the blue family and `gold-*` is the green family.
- **Dark mode:** colours are in `frontend/src/dark.css` and the button is `frontend/src/components/ThemeToggle.jsx`. The visitor's choice is saved in their browser.

### Messages
- **Email** is sent by the backend with Nodemailer (configure the `SMTP_*` variables). Every message is logged in `StudentMessage`, together with who sent it.
- **WhatsApp** opens `wa.me` with the text filled in, and staff press **Send** in WhatsApp. The message is still logged.
- A message sent from an inquiry moves that inquiry from **NEW** to **CONTACTED**.

### New API endpoints
| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/login` | Public (rate-limited). Body: `{adminKey}` or `{email,password}` |
| GET | `/api/teachers`, `/api/achievements?featured=true` | Public |
| GET | `/api/admin/me` | Staff |
| GET/POST/PATCH/DELETE | `/api/admin/teachers`, `/api/admin/achievements` | Staff |
| GET/POST/DELETE | `/api/admin/messages` | Staff |
| GET/POST/PATCH/DELETE | `/api/admin/managers` | **Super Admin only** |
| GET | `/api/media/:id` | Public (uploaded picture) |
| GET/POST/DELETE | `/api/admin/media` | Staff (POST is a `multipart/form-data` field named `file`) |

## Updating an existing installation

Extract a new version **over** your existing folder (choose *Replace*). This keeps your `backend/.env`, `frontend/.env` and `backend/prisma/migrations`. Then:

```bash
cd backend
npm install
npx prisma migrate dev --name update   # adds any new tables/columns; keeps your data
npm run dev
```
```bash
cd frontend
npm install
npm run dev
```

> **Never delete `backend/prisma/migrations`.** It records your database history. Without it, Prisma would ask to reset (erase) the database.

## Security notes

- The admin key is compared in constant time and must never be committed. `.env` is git-ignored.
- The shared admin key is fine for a small team. For multiple staff accounts, upgrade later to real auth (e.g. Supabase Auth or JWT sessions).
- Public inquiry submissions are validated, size-limited (100 KB JSON), rate-limited, and protected by a honeypot field.
