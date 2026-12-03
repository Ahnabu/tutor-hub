# 🎓 TutorHub — Operations, Trust & Memory Platform for Private Tutors

> **High-trust operations, transparency, and anti-scam matching platform for private tutors and guardians in Bangladesh.**  
> Built with **Next.js 16 (App Router + Turbopack)**, **Express 5**, **TypeScript**, **MongoDB / Mongoose**, and **Tailwind CSS v4**.

[![Next.js 16](https://img.shields.io/badge/Next.js-16%20(Turbopack)-black?style=flat-square&logo=next.js)](./frontend)
[![Express 5](https://img.shields.io/badge/Express-5.x-000000?style=flat-square&logo=express)](./backend)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178c6?style=flat-square&logo=typescript)](.)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind-v4-38bdf8?style=flat-square&logo=tailwindcss)](./frontend)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?style=flat-square&logo=node.js)](./backend)

---

## 📑 Table of Contents
1. [Core Features](#-core-features)
2. [Trust, Anti-Scam & Resume Features](#-trust-anti-scam--resume-features)
3. [Security & Reliability Architecture](#-security--reliability-architecture)
4. [Frontend Routes & Navigation](#-frontend-routes--navigation)
5. [Backend API Endpoints](#-backend-api-endpoints)
6. [Project Structure](#-project-structure)
7. [Local Development Setup](#-local-development-setup)
8. [Production Deployment (Vercel)](#-production-deployment-vercel)
9. [Mobile App (Android)](#-mobile-app-android)
10. [Testing](#-testing)

---

## 🚀 Core Features

### 1. Tuition Engine & Lifecycle Management
- **Flexible Cycle Models**:
  - **Weekly Cycle (`FIXED_WEEKLY`)**: Select class days (`Sat`–`Fri`) with automatic cycle target calculation.
  - **Monthly Cycle (`MONTHLY_CYCLE`)**: Configure target classes per cycle (e.g., `8`, `12`, `16`, `20`, `24`, `30` days).
- **Multi-Student Agreements**: Manage siblings or small batches under one contract, each with their own grade, curriculum, and subjects.
- **Pause, Resume & Quit / End Protocol**:
  - **Pause (`PAUSED`)**: Temporarily pause a tuition; session logging is blocked (`400 TUITION_PAUSED`) until resumed, while payment settlement remains available.
  - **Quit / End (`ARCHIVED`)**: End a tuition with confirmation modal; preserves all session logs and payment history under the **Ended** tab, locks new session logging (`400 TUITION_ARCHIVED`), and supports **Restore to Active** if ended by mistake.
  - **Status Filter Tabs**: Filter contracts by `Active`, `Paused`, `Ended`, or `All` in `/teacher`, with live `PAUSED` / `ENDED` status visibility in `/guardian` and `/guardian/view/[token]`.

### 2. "Next-Day Memory" Session Logger
- Automatically pre-fills the previous session's **unfinished topics**, **assigned homework**, and **next class plan** when opening the session logger.
- Per-student attendance (`PRESENT`, `ABSENT`, `LATE`) in multi-student sessions.
- Idempotency protection via `clientRequestId` to prevent duplicate session counts on retries.

### 3. PIN-Protected Guardian Transparency Portal (`/guardian/view/[token]`)
- **Zero-Login Access**: Guardians open a shareable link protected by a 4-to-6-digit Argon2id-hashed PIN.
- **Brute-Force Lockout**: 5 consecutive failed PIN attempts lock the link for 15 minutes (`authLimiter` + DB lock).
- **Privacy-Safe View**: Shows attendance, topics covered, homework, tutor remarks, cycle progress, tuition status (`PAUSED` / `ENDED`), and payment ledger—never internal teacher notes or private contact info.

### 4. Teacher Calendar, Flexible Scheduling, Reports & Reminders (`/teacher`)
- **Samsung Calendar-Inspired UI**: Responsive **Month** (Saturday-start grid with compact mobile dots & desktop pills + Selected Day panel), **Week**, **Day**, and **Agenda** views with full day names.
- **Calendar-Integrated Tuition Creation**: Pick repetition days (`Sat`–`Fri` with quick presets), start time, and duration alongside a live monthly **Calendar Preview** when creating a new tuition.
- **Flexible & Reschedulable Times**: Shift, mark tentative (`Flexible`), or cancel a single day's tuition without altering your weekly template (`Moved from ...` tracking), plus schedule personal meetings, tasks, and reminders with private teacher notes.
- **Daily, Weekly & Monthly Reports**: Planned vs. completed hours, category and per-tuition breakdowns, and **Export CSV**.
- **Teacher-Only 10-Minute Pre-Event Reminders**: Automated `TeacherReminderWorker` dispatches in-app `Notification` alerts and `EmailOutbox` emails 10 minutes before scheduled events (strictly teacher-only).
- **Built-In Quick Guide**: Interactive **How to Use** modal on the calendar toolbar.

### 5. Claimed Guardian Multi-Tutor Portal (`/guardian`)
- Parents can claim shadow accounts (`/claim-guardian?token=...`) to track all children and tutors in one dashboard, manage contact requests, oversee marketplace postings, and view **Upcoming Class Schedule** (showing scheduled & rescheduled tuition times, flexible badges, and guardian-visible notes—while keeping teacher private notes, meetings, and tasks strictly hidden).

### 5. Dual-Sided Marketplace & Mutual Contact Unlocking (`/marketplace`)
- Guardians post tuition requirements with class, curriculum, subjects, area, mode (`IN_PERSON`, `ONLINE`, `HYBRID`), schedule, and budget.
- Tutors browse with debounced search & filters and submit applications.
- Accepting an application atomically marks the post `HIRED`, rejects competing pending applications, and upserts a mutual `ContactGrant` unlocking phone/WhatsApp details.

### 6. Admin Command Center (`/admin`)
- Platform KPIs (`$facet`-aggregated), teacher credential verification queue (Approve/Reject with feedback), tuition audit inspector, global `SystemConfig` toggles (maintenance mode, post moderation, daily contact limits), and append-only `AuditLog` viewer.

---

## 🛡️ Trust, Anti-Scam & Resume Features

### 1. Verified Tutor Resume & Anonymized Tuitions Portfolio (`/teachers/[slug]`)
- **Print / Save Resume**: Built-in print-friendly resume view (`window.print()`).
- **Verified Track Record**: Live counts of Active Tuitions, Completed Tuitions, Total Sessions Logged, and Cycles Completed.
- **Anonymized Tuitions Portfolio**: Displays up to 10 real tuitions (`classGrades`, `curriculums`, `subjects`, `status`, `cycleNumber`, `completedDays/targetDays`, `startedAt`) with **zero student or guardian PII** exposed.

### 2. Guardian Anti-Scam & Tutor Turnover Signals
- Batch-computed in `backend/src/services/trust.service.ts` (`getGuardianTrustMap`) and displayed on both **`/marketplace` post cards** and **`IncomingRequestsModal` on `/teacher`**:
  - **`HIGH` (`Frequent Tutor Changes`)**: 2+ tuitions ended under 30 days or 3+ ended tuitions overall.
  - **`MODERATE` (`Moderate Turnover`)**: 1 short-tenure ended tuition or 2 ended tuitions.
  - **`LOW` (`Consistent History`)** / **`NEW` (`New Guardian`)**.
  - Shows active vs. ended tutor counts so tutors can evaluate guardian reliability before applying or approving direct contact.

---

## 🔒 Security & Reliability Architecture

- **Authentication & Sessions**: Argon2id password hashing, `httpOnly` JWT access/refresh cookies (`th_access_token`, `th_refresh_token`), atomic refresh token rotation (`findOneAndUpdate`) with family reuse theft detection, `tokenVersion` revocation (`logout-all` / password change), and OTP brute-force lockouts (5 attempts).
- **Edge & Client Route Guards**:
  - Next.js 16 `proxy.ts` protects `/teacher`, `/guardian`, `/admin`, `/profile`, and `/marketplace/create` at the edge.
  - `/login` and `/register` automatically redirect already-authenticated users to their role dashboard until they log out.
  - `api.ts` 401 interceptor only redirects from explicitly protected routes (never kicking public visitors off `/teachers` or `/marketplace`).
- **CORS, CSRF & Headers**: Strict origin allowlist (no wildcard `*.vercel.app`), `X-Requested-With: tutorhub` + production `Origin`/`Referer` validation in `csrf.ts`, `helmet`, `Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options: DENY`, and `Referrer-Policy: strict-origin-when-cross-origin`.
- **Input & Upload Safety**: Zod `.strict()` schemas, NoSQL `$`/`.` key stripping (`sanitizeInput`), `escapeRegex()` on all search/filter queries (ReDoS protection), MIME allowlist (`jpeg`, `png`, `webp`, `pdf`) + `type: 'authenticated'` on Cloudinary verification document uploads, and clean `400 INVALID_ID` handling for Mongoose `CastError`.
- **Data Integrity**: `withOptionalTransaction` (`backend/src/utils/transaction.ts`) wraps multi-document writes (`logSession`, `recordPayment`, `respondToApplication`) in ACID transactions on MongoDB Atlas / replica sets with standalone fallback; consistent `deletedAt: { $exists: false }` soft-delete filtering; and `GET /api/v1/cron/flush-outbox` for serverless email outbox retries.
- **UX, Light/Dark Mode & Accessibility**: Full Light & Dark theme support (`next-themes` + WCAG-AA contrast overrides), accessible `<Modal />` (`role="dialog"`, `aria-modal`, `Escape` close), shared `<ChangePasswordForm />`, debounced search (`useDebounce`), GPU-composited `scaleX` progress bars, `prefers-reduced-motion` support, and `not-found.tsx` / `error.tsx` / `loading.tsx`.

---

## 🗺️ Frontend Routes & Navigation

| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Landing page: Hero, Problem/Solution matrix, 4-step role workflow, feature showcase, FAQ, delayed interactive tour, modern 4-column footer. |
| `/teachers` | Public | Verified Tutor Directory with debounced search, subject/area filter chips, and skeleton loaders. |
| `/teachers/[slug]` | Public | SEO-optimized Tutor Resume: credentials, Track Record metrics, Anonymized Tuitions Portfolio, and privacy-gated Direct Contact card. |
| `/marketplace` | Public | Live Tuition Board with debounced search, area/mode filters, and Guardian Trust / Turnover badges. |
| `/marketplace/create` | `GUARDIAN` | Post a new tuition requirement (shows early login prompt if unauthenticated). |
| `/login`, `/register` | Guest-only | Auth screens (auto-redirect logged-in users to their dashboard). |
| `/verify-email` | Public | 6-digit OTP verification with paste support & 60s resend cooldown. |
| `/forgot-password`, `/reset-password` | Public | Token-based password reset flow. |
| `/claim-guardian` | Public (Token) | Activate shadow guardian accounts created by tutors. |
| `/guardian/view/[token]` | Public (PIN) | PIN-protected read-only tuition tracker (sessions, status, payments). |
| `/teacher` | `TEACHER` | Teacher Operations Dashboard: KPIs, Status Tabs (`Active`, `Paused`, `Ended`, `All`), Pause/Resume/Quit/Restore, Calendar-integrated Tuition Creation, Samsung-style Calendar & Reports (`Month`/`Week`/`Day`/`Agenda`, flexible rescheduling, 10m teacher reminders, CSV export), Next-Day Memory logger, payments, share links, incoming requests, profile & verification. |
| `/guardian` | `GUARDIAN` | Claimed Guardian Dashboard: linked tuitions with status badges, Upcoming Class Schedule (scheduled/rescheduled times & guardian notes), contact requests, marketplace posts & applicants. |
| `/admin` | `ADMIN` | Moderation Console: platform stats, verification queue, tuition audits, system config, audit logs. |
| `/profile` | Authenticated | Unified account overview, `<ChangePasswordForm />`, remote session revocation, GDPR data export, and account deactivation. |

---

## 📡 Backend API Endpoints

All endpoints are prefixed with `/api/v1` (plus `/healthz` and `/readyz` at root).

### Auth (`/api/v1/auth`)
| Method | Endpoint | Access | Notes |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Registers `TEACHER` or `GUARDIAN` and sends 6-digit OTP. |
| `POST` | `/auth/verify-email` | Public | Verifies `{ email, otp }` (max 5 attempts) and sets auth cookies. |
| `POST` | `/auth/resend-otp` | Public | Resends 6-digit OTP (60s cooldown). |
| `POST` | `/auth/login` | Public | Email/phone + password login; triggers OTP if unverified. |
| `POST` | `/auth/refresh` | Public | Atomic refresh rotation with family theft detection. |
| `POST` | `/auth/logout` / `/auth/logout-all` | Public / Auth | Revokes current or all device sessions (`tokenVersion` bump). |
| `POST` | `/auth/forgot-password` / `/auth/reset-password` | Public | 1-hour secure token password reset. |
| `POST` | `/auth/change-password` | Auth | Verifies current password before updating. |
| `GET` | `/auth/me` | Auth | Returns current user DTO. |
| `POST` | `/auth/claim-guardian/start` & `/verify` | Public | Shadow guardian claim flow with 5-attempt OTP lockout. |
| `GET` / `POST` | `/auth/export-data` & `/auth/delete-account` | Auth | GDPR data export & account deactivation. |

### Tuitions & Sessions (`/api/v1/tuitions`) — `TEACHER`
| Method | Endpoint | Notes |
|---|---|---|
| `POST` / `GET` | `/tuitions` | Create contract (auto-generates `tuitionCode` + shadow guardian) / list tuitions (bounded). |
| `GET` / `PATCH` | `/tuitions/:id` | Get single tuition / update fields or `status` (`ACTIVE`, `PAUSED`, `ARCHIVED`). |
| `POST` | `/tuitions/:id/archive` | Quit / End tuition (`status: ARCHIVED`). |
| `POST` | `/tuitions/:id/record-payment` | Record payment & optionally advance billing cycle (transactional). |
| `POST` | `/tuitions/:id/share-token` | Generate PIN-protected guardian share link. |
| `GET` / `POST` | `/tuitions/:id/sessions/prefill` & `/sessions` | Next-Day Memory prefill / log session (blocked if `PAUSED` or `ARCHIVED`). |
| `GET` / `PATCH` | `/tuitions/:id/sessions` & `/sessions/:sessionId` | Paginated session logs / edit session with audit trail. |

### Calendar & Reminders (`/api/v1/calendar`) — `TEACHER`
| Method | Endpoint | Notes |
|---|---|---|
| `GET` / `POST` | `/calendar` | Fetch merged calendar feed (`CalendarEvent` + virtual recurring tuitions + `SessionLog` status) / create task, meeting, reminder, or extra class. |
| `PATCH` / `DELETE` | `/calendar/:id` | Update/reschedule event (resets reminder) / soft-delete event. |
| `POST` | `/calendar/override-tuition` | Reschedule, mark flexible, or cancel a single recurring tuition date without changing the weekly template. |
| `GET` | `/calendar/report` | Daily, Weekly (Sat–Fri), Monthly, or Custom schedule & hours report. |
| `GET` / `POST` | `/calendar/reminders` & `/reminders/read` | Fetch teacher-only pre-event notifications / mark reminders read. |

### Public Directory, Guardian, Contact, Marketplace, Uploads, Admin & Cron
* **Teachers (`/api/v1/teachers`)**: `GET /` (validated query filters), `GET /:identifier` (public resume + `trackRecord` + `anonymizedTuitions`), `PATCH /profile`, `POST /verification`.
* **Guardian (`/api/v1/guardian`)**: `POST /view/:token/verify-pin` (rate-limited), `GET /view/:token` (includes `status`), `GET /tuitions` (`GUARDIAN`), `GET /calendar` (`GUARDIAN`, privacy-filtered tuition schedule).
* **Contact Requests (`/api/v1/contact-requests`)**: `POST /`, `GET /mine`, `GET /incoming` (includes `guardian.trust`, masks PII until `APPROVED`), `POST /:id/respond`, `GET /revealed/:teacherId`.
* **Marketplace (`/api/v1/marketplace`)**: `GET /posts` (includes `author.trust`), `GET /posts/:id`, `POST /posts` (`GUARDIAN`), `GET /my-posts` (`GUARDIAN`), `PATCH /posts/:id/close` (`GUARDIAN`), `POST /posts/:id/apply` (`TEACHER`), `GET /my-applications` (`TEACHER`), `GET /posts/:id/applications` (`GUARDIAN`), `POST /applications/:id/respond` (`GUARDIAN`, transactional).
* **Uploads (`/api/v1/uploads`)**: `POST /signature`, `POST /document` (MIME-validated, `authenticated` Cloudinary upload).
* **Admin (`/api/v1/admin`)**: `GET /stats` (`$facet`), `GET /verifications`, `POST /verifications/:teacherId/review`, `GET /tuitions`, `GET / PATCH /config`, `GET /audit-logs`.
* **Cron (`/api/v1/cron/flush-outbox`)**: `GET` endpoint (Bearer `CRON_SECRET` in production) to flush pending `EmailOutbox` emails.

---

## 🏗️ Project Structure

```text
TutorHub/
├── backend/
│   ├── api/index.ts                # Vercel serverless entry
│   ├── vercel.json                 # Serverless rewrites
│   └── src/
│       ├── config/                 # env, database, cors
│       ├── controllers/            # auth, tuition, session, guardian, teacher, contact, marketplace, upload, admin
│       ├── dtos/                   # Privacy-safe DTOs
│       ├── middlewares/            # auth, csrf, rateLimit, validate, errorHandler
│       ├── models/                 # User, Tuition, SessionLog, CycleHistory, ContactAccessRequest, ContactGrant, MarketplacePost, MarketplaceApplication, TeacherPrivateProfile, AuditLog, Notification, EmailOutbox, RefreshSession, SystemConfig
│       ├── routes/                 # Modular Express 5 routers
│       ├── schemas/                # Zod validation schemas
│       ├── services/               # Business logic + trust.service.ts + email.service.ts
│       ├── utils/                  # crypto, cookies, errors, sanitize, transaction
│       └── tests/                  # Vitest suites
├── frontend/
│   ├── next.config.ts              # API rewrites & security headers (CSP, HSTS, X-Frame-Options)
│   ├── public/                     # favicon.svg, icon.svg, llms.txt, llms-full.txt
│   └── src/
│       ├── proxy.ts                # Edge route protection (Next.js 16 convention)
│       ├── app/                    # App Router pages, layouts, sitemap.ts, robots.ts, manifest.ts, not-found.tsx, error.tsx, loading.tsx
│       ├── components/             # Navbar, BottomNav, Modal, ChangePasswordForm, OtpInput, ThemeToggle
│       ├── context/                # AuthContext (+ getDashboardPath)
│       ├── hooks/                  # useDebounce
│       └── lib/                    # api (Axios + refresh mutex), errorHandler
└── docs/                           # ARCHITECTURE.md, SECURITY.md, UPDATE_CHECKLIST.md, etc.
```

---

## ⚡ Local Development Setup

### Prerequisites
- **Node.js** v20+
- **MongoDB** (Atlas or local replica set; standalone local Mongo works via `withOptionalTransaction`)

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
# Configure MONGODB_URI, JWT secrets, COOKIE_SECRET, ADMIN_PASSWORD, and Gmail App Password (SMTP_USER / SMTP_PASS)
npm run seed:admin
npm run dev          # Starts on http://localhost:5000
```

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env.local
# Set NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
npm run dev          # Starts on http://localhost:3000
```

---

## 🌐 Production Deployment (Vercel)

### Backend Environment Variables
- `NODE_ENV=production`, `API_PREFIX=/api/v1`, `MONGODB_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `COOKIE_SECRET`
- `CORS_ORIGIN=https://your-frontend.vercel.app`
- `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_SECURE=true`, `SMTP_USER`, `SMTP_PASS` (16-char Google App Password), `EMAIL_FROM`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `CRON_SECRET` (optional Bearer secret for `/api/v1/cron/flush-outbox`)

### Frontend Environment Variables
- `BACKEND_INTERNAL_URL=https://your-backend.vercel.app`
- `NEXT_PUBLIC_APP_URL=https://your-domain.com`

---

## 🧪 Testing & Verification

```bash
# Backend typecheck, build & Vitest suite
cd backend
npm run typecheck
npm run build
npm test

# Frontend typecheck & production build
cd ../frontend
npx tsc --noEmit
npm run build

# Mobile typecheck, lint & production Android bundle
cd ../mobile
npx tsc --noEmit
npm run lint
npx expo export --platform android
```

---

## 📱 Mobile App (Android)

TutorHub includes a standalone **Expo (React Native + Hermes + New Architecture)** mobile app in `./mobile` with `expo-secure-store` token storage, MMKV offline query caching, `FlashList`, and R8 release shrinking.

### Scan to Download (Android APK)

<p align="center">
  <img src="./docs/tutorhub-apk-qr.svg" alt="Scan QR code to download TutorHub Android APK" width="220" />
</p>

- **Direct Download:** [Download `tutorhub.apk` (Latest Release)](https://github.com/Ahnabu/tutor-hub/releases/latest/download/tutorhub.apk)
- **Automated Builds:** Pushing changes in `mobile/` triggers [`.github/workflows/mobile-android.yml`](./.github/workflows/mobile-android.yml), which builds `tutorhub.apk` and publishes it to the `mobile-latest` GitHub Release.
- **EAS Cloud Build (Optional):**
  ```bash
  cd mobile
  npx eas-cli login
  npx eas-cli build -p android --profile preview      # Direct sideloadable APK
  npx eas-cli build -p android --profile production   # Play Store AAB with R8 shrinking
  ```

---

## 📄 License
This project is licensed under the MIT License.
