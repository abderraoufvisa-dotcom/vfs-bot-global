# Troubleshooting Guide

---

## Backend Issues

### `Cannot find module '@modules/logs/logger'`
**Cause:** Logs module was missing from the repository.  
**Fix:** The module has been created at `src/modules/logs/logger.ts`. Run `npm run build`.

---

### `Cannot find module '@prisma/client'` / Prisma type errors
**Cause:** Prisma client has not been generated.  
**Fix:**
```bash
cd backend
npx prisma generate
```
If the database schema changed, also run:
```bash
npx prisma migrate dev
```

---

### `Invalid environment variables` at startup
**Cause:** One or more required env vars are missing or invalid.  
**Fix:** Check `.env` against `.env.example`. The startup error message lists which keys are wrong.

Common issues:
- `DATABASE_URL` not set or wrong format
- `PROFILE_ENCRYPTION_KEY` not exactly 64 hex characters
- `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` shorter than 32 characters

---

### `ECONNREFUSED` when connecting to Redis
**Cause:** Redis is not running or `REDIS_URL` is wrong.  
**Fix:**
```bash
# Check Redis is running
docker ps | grep redis
# Or start it
docker-compose up -d redis
```

---

### `ECONNREFUSED` when connecting to PostgreSQL
**Cause:** PostgreSQL is not running or `DATABASE_URL` is wrong.  
**Fix:**
```bash
docker ps | grep postgres
docker-compose up -d db
```

---

### Playwright fails to launch browser
**Cause:** Chromium binaries not installed.  
**Fix:**
```bash
cd backend
npx playwright install chromium
# If in Docker, ensure the Dockerfile includes:
# RUN npx playwright install --with-deps chromium
```

---

### `Target page, context or browser has been closed` during booking
**Cause:** Session expired mid-flow.  
**Fix:** The engine automatically clears the session cookie cache when it detects login errors.
If it persists, manually delete session files:
```bash
rm -rf /app/sessions/<profileId>
```

---

## Monitor Issues

### Monitor starts but detects no slots
**Possible causes:**
1. VFS availability URL has changed — check DevTools network capture and update `vfs.selectors`
2. Response format changed — log the raw response and check `monitor.service.ts`
3. All slots already booked — normal for high-demand routes (Angola→Portugal)

**Fix:** Set log level to debug and check monitor poll responses:
```bash
GET /api/logs?eventType=SLOT_DETECTED&limit=50
```

---

### IP blocked / 403 on VFS requests
**Cause:** VFS has blocked the current IP.  
**Fix:**
1. Enable proxy rotation in Settings (`proxy.provider`)
2. Add residential proxies via `POST /api/proxy`
3. Blocked proxies auto-disable after 3 blocks; reset with `POST /api/proxy/:id/reset`

---

## CAPTCHA Issues

### CAPTCHA never resolves (timeout)
**Cause:** 2Captcha API key invalid, or manual modal not shown.  
**Fix:**
1. Check `TWOCAPTCHA_API_KEY` in `.env`
2. Check 2Captcha account balance at https://2captcha.com
3. Switch to `CAPTCHA_SOLVER=manual` and solve via dashboard modal

---

### `2Captcha: ERROR_ZERO_BALANCE`
**Cause:** No balance on 2Captcha account.  
**Fix:** Top up balance at https://2captcha.com or switch to `CAPTCHA_SOLVER=manual`.

---

## Frontend Issues

### Dashboard shows "Waiting for events…" indefinitely
**Cause:** WebSocket not connected or backend not running.  
**Fix:**
1. Check backend is running: `curl http://localhost:3001/api/health`
2. Check WebSocket URL in `frontend/.env.local`:
   ```
   NEXT_PUBLIC_API_URL=http://localhost:3001
   ```
3. Check browser console for WebSocket connection errors

---

### `401 Unauthorized` on API calls
**Cause:** JWT access token expired.  
**Fix:** The frontend should auto-refresh on 401. If it doesn't, log out and back in.

---

## Docker Issues

### `docker-compose up` fails with port conflict
**Fix:**
```bash
# Find process using port 3001
lsof -i :3001
kill <PID>
```

---

### Database migration fails in Docker
**Fix:**
```bash
docker-compose exec app npx prisma migrate deploy
# If tables already exist but schema is out of sync:
docker-compose exec app npx prisma migrate reset
```

---

## Common Error Codes

| HTTP Code | Code field | Meaning |
|-----------|-----------|---------|
| 400 | `VALIDATION_ERROR` | Request body failed Zod validation |
| 401 | `UNAUTHORIZED` | Missing or invalid JWT |
| 403 | `FORBIDDEN` | Insufficient role (OPERATOR trying ADMIN action) |
| 404 | `NOT_FOUND` | Resource does not exist |
| 429 | — | Rate limit exceeded (100 req/15 min) |
| 500 | — | Unhandled server error — check logs |
