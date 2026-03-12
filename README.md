# VFS Global Appointment Automation Bot

A full-stack appointment automation system for VFS Global visa applications. Monitors appointment slots in real-time, auto-books on behalf of multiple applicant profiles, handles captchas, rotates proxies, and sends instant notifications via Telegram, Email, and Web Push.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), TailwindCSS, React Query, Zustand, Socket.IO client |
| Backend | Node.js + Express + TypeScript |
| Database | PostgreSQL 16 + Prisma ORM |
| Queue | Redis 7 + BullMQ |
| Automation | Playwright + stealth plugin |
| Real-time | Socket.IO (WebSocket) |
| Auth | JWT (access + refresh token rotation) |
| Notifications | Telegram Bot API, Nodemailer SMTP, Web Push (VAPID) |

---

## Project Structure

```
vfs-booking-bot/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma          # Database models
│   │   ├── seed.ts                # Seeds admin + default settings
│   │   └── migrations/
│   ├── src/
│   │   ├── config/                # env, database, redis singletons
│   │   ├── middleware/            # auth, rbac, rateLimit, validate, errorHandler
│   │   ├── modules/
│   │   │   ├── auth/              # JWT login + refresh rotation
│   │   │   ├── profiles/          # CRUD, AES-256 encryption, Excel bulk import
│   │   │   ├── monitor/           # HTTP polling loop, slot diffing
│   │   │   ├── booking/           # BullMQ job enqueue + Playwright worker
│   │   │   ├── engine/            # Playwright stealth browser + VFS navigator
│   │   │   ├── captcha/           # 2Captcha auto-solve + manual WebSocket fallback
│   │   │   ├── proxy/             # Pool manager + block detector + auto-rotation
│   │   │   ├── notifications/     # Telegram, SMTP, Web Push dispatcher
│   │   │   ├── settings/          # DB-backed config with in-memory cache
│   │   │   ├── logs/              # Winston + DB transport + CSV export
│   │   │   └── websocket/         # Socket.IO server with JWT handshake auth
│   │   └── index.ts
│   ├── Dockerfile
│   ├── Dockerfile.dev
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── (auth)/login/      # Login page
│   │   │   └── (protected)/
│   │   │       ├── dashboard/     # Status cards + live log feed
│   │   │       ├── setup/         # Monitor configuration
│   │   │       ├── profiles/      # Applicant profile management
│   │   │       ├── logs/          # Filterable log table + CSV export
│   │   │       └── settings/      # Notifications, proxy, captcha config
│   │   ├── hooks/
│   │   │   ├── useWebSocket.ts    # Auto-reconnect Socket.IO hook
│   │   │   └── useCaptchaPrompt.ts# Manual captcha modal handler
│   │   ├── lib/api.ts             # Axios with JWT interceptors + auto-refresh
│   │   └── store/                 # Zustand: authStore, monitorStore
│   ├── Dockerfile
│   ├── Dockerfile.dev
│   └── package.json
├── infra/
│   ├── nginx/nginx.conf           # Reverse proxy + WebSocket upgrade headers
│   └── postgres/init.sql
├── docker-compose.yml             # Production stack
├── docker-compose.dev.yml         # Development stack (hot reload)
├── .env.example                   # All environment variables documented
└── package.json                   # npm workspaces root
```

---

## Prerequisites

Install these before anything else:

| Tool | Version | Download |
|---|---|---|
| Node.js | 20+ | https://nodejs.org |
| Docker Desktop | Latest | https://www.docker.com/products/docker-desktop |
| Git | Any | https://git-scm.com |

> **AI IDE users (Cursor, Windsurf, VS Code + Copilot):** Clone the repo and open the root folder. The AI will have full context of the monorepo.

---

## Quick Start (Development)

### 1. Clone the repository

```bash
git clone https://github.com/MuhammmadMuneerZameer/vfs-booking-bot.git
cd vfs-booking-bot
```

### 2. Set up environment variables

```bash
cp .env.example backend/.env
```

Open `backend/.env` and fill in the required values (see [Environment Variables](#environment-variables) below). The defaults work for local development — only the external service keys (Telegram, SMTP, 2Captcha, proxies) need real values to use those features.

### 3. Install dependencies

```bash
npm install
```

This installs dependencies for both `backend` and `frontend` workspaces in one command.

### 4. Start infrastructure (PostgreSQL + Redis)

Make sure Docker Desktop is running, then:

```bash
docker-compose -f docker-compose.dev.yml up -d postgres redis
```

Wait ~10 seconds for PostgreSQL to be ready. Verify:

```bash
docker-compose -f docker-compose.dev.yml ps
```

Both services should show `healthy` / `running`.

### 5. Run database migrations

```bash
cd backend
npx prisma migrate dev --name init
```

### 6. Seed the database

```bash
npm run db:seed
```

This creates:
- Admin user: `admin@vfsbot.local` / `admin123`
- Operator user: `operator@vfsbot.local` / `operator123`
- Default system settings

### 7. Start the backend

```bash
# From the backend/ directory
npm run dev
```

Backend starts on **http://localhost:3001**. Verify it is working:

```bash
curl http://localhost:3001/api/health
# Expected: {"status":"ok","timestamp":"..."}
```

### 8. Start the frontend

Open a new terminal:

```bash
cd frontend
npm run dev
```

Frontend starts on **http://localhost:3000**

### 9. Open the dashboard

Navigate to **http://localhost:3000** in your browser. You will be redirected to the login page. Use the seeded admin credentials to log in.

---

## Running with Docker (Full Stack)

To run everything in Docker with hot reload (recommended for AI IDE sessions where you want a clean environment):

```bash
# From project root — builds and starts all 4 services
docker-compose -f docker-compose.dev.yml up --build
```

Then in a separate terminal, run migrations and seed:

```bash
docker-compose -f docker-compose.dev.yml exec backend npx prisma migrate deploy
docker-compose -f docker-compose.dev.yml exec backend npm run db:seed
```

Services and ports:

| Service | Port | URL |
|---|---|---|
| Frontend | 3000 | http://localhost:3000 |
| Backend API | 3001 | http://localhost:3001/api |
| PostgreSQL | 5432 | postgresql://vfsuser:vfspass@localhost:5432/vfsdb |
| Redis | 6379 | redis://:redispass@localhost:6379 |

---

## Environment Variables

Copy `.env.example` to `backend/.env` and configure the values:

```env
# ── Server ───────────────────────────────────────────────
NODE_ENV=development
PORT=3001
FRONTEND_URL=http://localhost:3000

# ── Database ─────────────────────────────────────────────
DATABASE_URL=postgresql://vfsuser:vfspass@localhost:5432/vfsdb

# ── Redis ────────────────────────────────────────────────
REDIS_URL=redis://:redispass@localhost:6379

# ── Auth ─────────────────────────────────────────────────
# Generate: openssl rand -hex 64
JWT_ACCESS_SECRET=<64-byte hex string>
JWT_REFRESH_SECRET=<64-byte hex string>
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

# ── Encryption ───────────────────────────────────────────
# Used to AES-256-GCM encrypt passport numbers and DOBs stored in the DB
# Generate: openssl rand -hex 32
PROFILE_ENCRYPTION_KEY=<32-byte hex string>

# ── Captcha ──────────────────────────────────────────────
TWOCAPTCHA_API_KEY=           # Get from 2captcha.com (leave blank for manual mode)
CAPTCHA_SOLVER=twocaptcha     # Options: twocaptcha | manual

# ── Proxy ────────────────────────────────────────────────
PROXY_DEFAULT_PROVIDER=brightdata

# ── Telegram notifications ───────────────────────────────
TELEGRAM_BOT_TOKEN=           # Create bot via @BotFather on Telegram
TELEGRAM_CHAT_ID=             # Your personal or group chat ID

# ── Email notifications ──────────────────────────────────
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=                    # Gmail address
SMTP_PASS=                    # Gmail App Password (not your login password)
SMTP_FROM="VFS Bot <noreply@example.com>"

# ── Web Push notifications ───────────────────────────────
# Generate: cd backend && npx web-push generate-vapid-keys
VAPID_PUBLIC_KEY=
VAPID_PRIVATE_KEY=
VAPID_SUBJECT=mailto:admin@example.com

# ── Automation tuning ────────────────────────────────────
BOOKING_CONCURRENCY=3              # Parallel Playwright instances (~200MB RAM each)
MONITOR_DEFAULT_INTERVAL_MS=10000  # Slot poll interval in ms (min recommended: 5000)
SESSION_DIR=/app/sessions          # Where per-profile session cookies are stored
BOOKING_MAX_RETRIES=3
```

### Generating secrets quickly

```bash
# JWT secrets (run twice for access + refresh)
openssl rand -hex 64

# Encryption key
openssl rand -hex 32

# VAPID keys for Web Push
cd backend && npx web-push generate-vapid-keys
```

---

## Available Scripts

### Root workspace

```bash
npm run backend:dev      # Start backend with hot reload
npm run frontend:dev     # Start frontend dev server
npm run test             # Run backend test suite
```

### Backend (`cd backend`)

```bash
npm run dev              # Start with ts-node-dev hot reload
npm run build            # Compile TypeScript → dist/
npm run start            # Run compiled production build
npm run db:migrate       # Run Prisma migrations (dev)
npm run db:migrate:prod  # Run Prisma migrations (production — no prompt)
npm run db:seed          # Seed database with admin user + default settings
npm run db:studio        # Open Prisma Studio GUI at http://localhost:5555
npm run test             # Run Jest unit tests
npm run lint             # ESLint check
npm run lint:fix         # ESLint auto-fix
```

### Frontend (`cd frontend`)

```bash
npm run dev              # Start Next.js dev server at http://localhost:3000
npm run build            # Build production bundle
npm run start            # Start production Next.js server
npm run lint             # Next.js ESLint check
```

---

## External Services Setup

### 2Captcha (Automatic captcha solving)

1. Register at [2captcha.com](https://2captcha.com)
2. Fund your balance (~$3 per 1000 solves)
3. Copy your API key to `TWOCAPTCHA_API_KEY` in `backend/.env`
4. Set `CAPTCHA_SOLVER=twocaptcha`

If you leave `TWOCAPTCHA_API_KEY` blank, the system falls back to manual mode — a captcha image will appear as a modal in the dashboard for you to solve manually.

### Telegram Notifications

1. Open Telegram and search for `@BotFather`
2. Send `/newbot` and follow the prompts to create a bot
3. Copy the bot token to `TELEGRAM_BOT_TOKEN`
4. Start a chat with your bot, then open this URL in a browser:
   ```
   https://api.telegram.org/bot<YOUR_TOKEN>/getUpdates
   ```
5. Copy the `chat.id` value from the JSON response to `TELEGRAM_CHAT_ID`

### Gmail SMTP

1. Enable 2-factor authentication on your Google account
2. Go to: Google Account → Security → App Passwords
3. Create an App Password for "Mail"
4. Set `SMTP_USER` to your Gmail address and `SMTP_PASS` to the generated App Password

### Residential Proxies (BrightData / SmartProxy)

1. Sign up for a residential proxy provider (BrightData recommended for Angola geo-targeting)
2. Once the app is running, add proxies through the UI: **Settings → Proxies → Add Proxy**
3. The proxy system auto-rotates on each request and auto-disables proxies that get blocked 3+ times

---

## How It Works

### Monitor Flow

```
Start Monitor (Setup page)
  → Backend starts HTTP polling loop (every N seconds, default 10s)
  → Polls VFS Global slot availability endpoint via axios (NOT Playwright — keeps latency under 200ms)
  → Diffs new slot list against last known slots
  → On new slot found:
      - Emits SLOT_DETECTED event via Socket.IO to all connected clients
      - Enqueues a BullMQ booking job for each selected profile (ordered by priority: HIGH first)
```

### Booking Flow

```
BullMQ Worker picks up job (concurrency: 3 default)
  → Launches Playwright browser (stealth plugin, rotating user agent, proxy injected)
  → Loads session cookies from sessions/{profileId}.json (skips re-login if valid)
  → Navigates VFS Global site using the state machine in vfs.navigator.ts
  → Fills applicant form using profile data from DB (passport, DOB, etc.)
  → Detects and handles captcha:
      - Auto mode: sends to 2Captcha, polls for solution, injects token
      - Manual mode: screenshots captcha → WebSocket event → UI modal → user types solution
  → Submits booking form
  → Extracts confirmation number from success page
  → Saves booking record to DB with status SUCCESS
  → Dispatches notifications (Telegram + Email + Web Push)
  → Closes browser (always, even on error — in finally block)
```

### Session Persistence

Each applicant profile's login cookies are saved to `sessions/{profileId}.json`. On subsequent bookings the system loads these cookies first — if still valid, it skips the login step entirely, saving 10–15 seconds per booking attempt.

---

## Dashboard Pages

| Page | URL | Description |
|---|---|---|
| Dashboard | `/dashboard` | Live status cards, real-time WebSocket log feed, slot detection alerts |
| Setup | `/setup` | Start/stop monitors, choose destination, visa type, profiles, interval, and mode |
| Profiles | `/profiles` | Add, edit, delete applicant profiles; bulk import via Excel (.xlsx) |
| Logs | `/logs` | Full searchable log history with level/event filters and CSV export |
| Settings | `/settings` | Configure notifications, manage proxy pool, set captcha mode |

---

## Default Login Credentials

> Change these immediately in any environment that is not purely local.

| Role | Email | Password |
|---|---|---|
| Admin | `admin@vfsbot.local` | `admin123` |
| Operator | `operator@vfsbot.local` | `operator123` |

---

## Production Deployment

### 1. Build and start the full stack

```bash
docker-compose up -d --build
```

### 2. Run migrations and seed

```bash
docker-compose exec backend npx prisma migrate deploy
docker-compose exec backend npm run db:seed
```

### 3. Environment hardening checklist

- [ ] Generate fresh `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` (`openssl rand -hex 64`)
- [ ] Generate a new `PROFILE_ENCRYPTION_KEY` (`openssl rand -hex 32`)
- [ ] Set `NODE_ENV=production`
- [ ] Change default admin password after first login
- [ ] Use a strong PostgreSQL password and Redis password
- [ ] Set `FRONTEND_URL` to your actual public domain
- [ ] Configure Nginx SSL termination (Let's Encrypt / Certbot)

### Recommended server specs

| Component | Minimum | Recommended |
|---|---|---|
| CPU | 2 vCPU | 4 vCPU |
| RAM | 4 GB | 8 GB (3 concurrent Playwright instances need ~600MB) |
| Disk | 20 GB SSD | 40 GB SSD |
| OS | Ubuntu 22.04 LTS | Ubuntu 22.04 LTS |

---

## Running Tests

```bash
cd backend
npm run test
```

Current test coverage:

| File | Tests |
|---|---|
| `src/utils/crypto.test.ts` | AES-256-GCM encrypt/decrypt round-trip |
| `src/utils/retry.test.ts` | Exponential backoff with configurable factor |
| `src/modules/monitor/monitor.service.test.ts` | Slot diffing algorithm |

---

## Troubleshooting

### `Cannot find module '@config/env'` (backend startup)

The backend uses TypeScript path aliases. Always start the backend using `npm run dev` from `package.json` — the script includes `-r tsconfig-paths/register`. Never run `ts-node src/index.ts` directly.

### `Environment variable not found: DATABASE_URL`

The file must be at `backend/.env` (not project root `.env`). Copy it:

```bash
cp .env.example backend/.env
```

### `@prisma/client did not initialize yet`

Run Prisma generate from the backend directory:

```bash
cd backend && npx prisma generate
```

This is required after cloning and after any schema change.

### Docker: `Cannot connect to the Docker daemon`

Docker Desktop must be running before any `docker-compose` command. Start Docker Desktop from your system tray or applications folder.

### PostgreSQL: connection refused

The postgres container might not be healthy yet. Check:

```bash
docker-compose -f docker-compose.dev.yml ps
```

Wait for the `postgres` service to show `(healthy)` before starting the backend.

### Frontend: `Configuring Next.js via 'next.config.ts' is not supported`

The config file must be `next.config.mjs` (not `.ts`). This is already correct in the repo — if you see this error, check that you have not accidentally renamed the file.

### Frontend: `.map is not a function` on Setup page

Both `profiles/page.tsx` and `setup/page.tsx` must use the same React Query shape for `queryKey: ['profiles']`. Both should return `r.data` from the queryFn (an object `{ items, nextCursor }`) and extract `.items ?? []` in the component. This is already fixed in the current codebase.

---

## License

Private — all rights reserved.
