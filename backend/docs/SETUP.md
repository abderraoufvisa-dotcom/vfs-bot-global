# Setup Guide

## Prerequisites

- Node.js ≥ 20
- Docker + Docker Compose
- PostgreSQL (via Docker or external)
- Redis (via Docker or external)
- A VFS Global account for Angola (one per applicant profile)

---

## 1. Clone & Install

```bash
git clone https://github.com/abderraoufvisa-dotcom/vfs-bot-global.git
cd vfs-bot-global
npm install          # installs all workspaces (backend + frontend)
```

---

## 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and fill in:

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `REDIS_URL` | ✅ | Redis connection string |
| `JWT_ACCESS_SECRET` | ✅ | ≥ 32 random chars |
| `JWT_REFRESH_SECRET` | ✅ | ≥ 32 random chars |
| `PROFILE_ENCRYPTION_KEY` | ✅ | 64-char hex string (32 bytes) — generate with `openssl rand -hex 32` |
| `TWOCAPTCHA_API_KEY` | Optional | 2Captcha API key (leave empty for manual CAPTCHA) |
| `CAPTCHA_SOLVER` | Optional | `twocaptcha` or `manual` (default: `manual`) |
| `TELEGRAM_BOT_TOKEN` | Optional | Telegram bot token from @BotFather |
| `TELEGRAM_CHAT_ID` | Optional | Telegram chat ID for notifications |
| `SMTP_HOST` | Optional | SMTP server host |
| `SMTP_USER` | Optional | SMTP username |
| `SMTP_PASS` | Optional | SMTP password |
| `VAPID_PUBLIC_KEY` | Optional | Web Push VAPID public key |
| `VAPID_PRIVATE_KEY` | Optional | Web Push VAPID private key |

### Generate VAPID keys
```bash
npx web-push generate-vapid-keys
```

---

## 3. Database Setup

```bash
cd backend
npx prisma migrate dev --name init
npx prisma db seed           # creates default admin user
```

Default admin credentials (from seed):
- Email: `admin@example.com`
- Password: `admin123` — **change immediately!**

---

## 4. Install Playwright Browsers

```bash
cd backend
npx playwright install chromium
```

---

## 5. Run Development Servers

### Option A — Docker Compose (recommended)
```bash
docker-compose -f docker-compose.dev.yml up
```

Services:
- Backend: http://localhost:3001
- Frontend: http://localhost:3000
- Database: localhost:5432
- Redis: localhost:6379

### Option B — Manual
```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm run dev
```

---

## 6. First Login

1. Open http://localhost:3000
2. Login with `admin@example.com` / `admin123`
3. Go to **Settings** and configure notifications, proxy, and CAPTCHA solver
4. Go to **Profiles** and add your first applicant
5. Go to **Setup** and start a monitor

---

## 7. Add VFS Credentials

VFS account credentials are currently stored as environment variables per profile:

```env
VFS_PASSWORD_<profileId>=your_vfs_password
```

> **TODO:** A future release will store these encrypted in the Profile model.

---

## 8. Running Tests

```bash
cd backend && npm test
```
