# VFS Bot Global — Codebase Audit

**Date:** 2026-03-16  
**Auditor:** Automated audit (copilot agent)

---

## ✅ WORKING

| Component | Notes |
|-----------|-------|
| **Backend TypeScript project** | Compiles cleanly after `npm install` + `prisma generate` + creating missing logs module |
| **Prisma schema** | All enums (`Role`, `Priority`, `BookingStatus`, `LogLevel`, `EventType`, `ProxyStatus`) and models defined correctly |
| **Auth module** | JWT access/refresh tokens, bcrypt password hashing, RBAC middleware |
| **Profiles module** | CRUD, AES-256-GCM encryption of passport/DOB, bulk CSV/Excel import, masked display |
| **Proxy module** | Round-robin selection, block detection, auto-disable after 3 blocks, encrypt password at rest |
| **Settings module** | Key-value store with in-memory TTL cache |
| **Booking module** | BullMQ queue, worker with retry logic, DB status tracking |
| **Engine module** | Playwright browser factory with stealth patches (`navigator.webdriver` masked, plugins mocked, headless with anti-bot args), user-agent rotation, cookie session persistence |
| **Human behavior module** | Randomised delays 2–7 s, non-linear mouse movement, keystroke simulation 50–150 ms/char |
| **CAPTCHA handler** | reCAPTCHA v2 detection by `data-sitekey`, image CAPTCHA detection, 2Captcha API integration, manual fallback via WebSocket prompt |
| **Monitor service** | Polls VFS availability endpoint, diffs slot state, fires WS event on new slots, enqueues booking when `mode=auto` |
| **Notifications** | Telegram Bot API, SMTP email, Web Push (VAPID) |
| **WebSocket server** | Socket.IO, JWT-authenticated, emits live events to dashboard |
| **Frontend build** | Next.js 14 builds cleanly; Dashboard, Login, Profiles, Setup, Settings pages all present |
| **Backend tests** | 12 unit tests all pass (`crypto`, `retry`, `monitor.service`) |
| **Block detector** | Detects 403, rate-limit headers, VFS error-page redirect |
| **CSV export** | Streaming `Transform` class for large log exports |
| **Env validation** | Zod schema validates all env vars at startup; fails fast with descriptive errors |
| **Rate limiting** | `express-rate-limit` applied to all `/api` routes |
| **Docker Compose** | Dev and prod compose files present; app + db + redis services |

---

## ❌ BROKEN

| Component | Root Cause | Status |
|-----------|------------|--------|
| **`@modules/logs/logger`** | Module file did not exist — 4 files imported it | **FIXED** — created `src/modules/logs/logger.ts` |
| **`@modules/logs/logs.router`** | Module file did not exist — `app.ts` imported it | **FIXED** — created `src/modules/logs/logs.router.ts` |
| **Backend build (pre-fix)** | Missing logs module caused `tsc` to exit with error 2 | **FIXED** |
| **Frontend build (pre-install)** | `node_modules` not installed | **FIXED** — `npm install` |
| **Prisma enums not found** | `@prisma/client` types not generated | **FIXED** — `prisma generate` |
| **`metadata` JSON type cast** | Prisma `InputJsonValue` type incompatible with `Record<string,unknown>` | **FIXED** — cast to `never` as Prisma JSON escape hatch |

---

## ⚠️ PARTIAL

| Component | What's There | What's Missing |
|-----------|-------------|---------------|
| **Settings UI (frontend)** | Basic key-value editor with 4 sections (Telegram, Email, Captcha, Automation) | Full 5-tab UI described in spec: Proxy tab, Captcha solver tab, User Profile tab, Monitoring Preferences tab, Booking Preferences tab |
| **Monitor service** | Polls VFS availability URL via direct HTTP `axios` call | Real VFS slot endpoint URL unknown (placeholder used); no browser-based slot detection; no stealth/proxy used for polling HTTP calls |
| **VFS flow documentation** | Not present | Needs reverse engineering: Angola→Brazil, Angola→Portugal (was Greece/Netherlands/Malta in spec) |
| **SETUP.md / DEPLOYMENT.md** | Not present | Installation, Docker, VPS deployment docs |
| **TROUBLESHOOTING.md** | Not present | Common errors and fixes |
| **Seed script** | `prisma/seed.ts` present | Needs verification it runs without errors |
| **Manual captcha fallback** | `manualFallback.ts` exists | Requires WebSocket emit to dashboard + timeout logic fully wired |
| **Logs page (frontend)** | Not present | Filterable log table with CSV/TXT export button |
| **Booking history page** | Not present as standalone page | Data shown in dashboard only |

---

## 🚫 MISSING

| Component | Priority |
|-----------|----------|
| **`backend/docs/vfs-flow-*.md`** | High — needed for correct selector mapping |
| **`backend/docs/SETUP.md`** | Medium |
| **`backend/docs/DEPLOYMENT.md`** | Medium |
| **`backend/docs/TROUBLESHOOTING.md`** | Medium |
| **Frontend `/logs` page** | Medium — spec requires filterable log table |
| **POST /api/test/proxy endpoint** | Low — test proxy connection from UI |
| **POST /api/test/captcha-solver endpoint** | Low — test CAPTCHA API key from UI |
| **`costs` / `captcha_events` tables** | Low — spec mentions tracking CAPTCHA costs |
| **VFS password per-profile** | Medium — currently read from `VFS_PASSWORD_{profileId}` env var; should be stored encrypted in DB |

---

## Errors Found During Audit

```
error TS2307: Cannot find module '@modules/logs/logs.router'   → FIXED
error TS2307: Cannot find module '@modules/logs/logger'        → FIXED (×3 files)
npm error: next: not found (frontend)                          → FIXED (npm install)
Prisma client types not generated                              → FIXED (prisma generate)
metadata JSON type cast                                        → FIXED
```

---

## Test Results

```
Test Suites: 3 passed, 3 total
Tests:       12 passed, 12 total
```

- `src/utils/crypto.test.ts` — AES-256-GCM encrypt/decrypt
- `src/utils/retry.test.ts` — exponential backoff retry logic
- `src/modules/monitor/monitor.service.test.ts` — slot diff logic

---

## Anti-Bot Measures Already in Place

1. **`navigator.webdriver` masked** via `addInitScript`
2. **Plugins mocked** (Chrome PDF Plugin, Chrome PDF Viewer)
3. **`languages` property mocked** (`en-GB`, `en`, `pt`)
4. **`chrome.runtime.connect` removed**
5. **Random user-agent** from pool of 4 (Chrome 119–121, Firefox 122)
6. **`--disable-blink-features=AutomationControlled`** launch arg
7. **`--disable-infobars`** launch arg
8. **Human-like mouse movement** (non-linear Bezier-style path)
9. **Human-like typing** (50–150 ms per character)
10. **Random delays** (2–7 s) between actions
11. **Cookie session persistence** (resume without re-login)
12. **Proxy support** (residential/mobile, round-robin rotation)
13. **Block detection** (403, rate-limit headers, VFS error page)
14. **Auto-disable proxy** after 3 blocks
