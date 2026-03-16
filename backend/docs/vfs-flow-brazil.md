# VFS Global Flow — Angola → Brazil (AGO → BRA)

**Route:** `https://visa.vfsglobal.com/ago/bra/`  
**Status:** Placeholder — requires live reverse engineering against real site  
**Last updated:** 2026-03-16

---

## Overview

VFS Global Angola-Brazil appointments are booked through the VFS Global web portal.
All navigation must be performed with a stealth browser (Playwright + stealth patches)
to avoid Cloudflare / DataDome bot detection.

---

## Authentication Flow

1. **Landing page:** `https://visa.vfsglobal.com/ago/bra/en/`
2. **Sign In URL:** `https://visa.vfsglobal.com/ago/bra/en/signin`
3. **Fields:**
   - `input[type="email"]` — applicant VFS account email
   - `input[type="password"]` — VFS account password
4. **Submit:** Click `button[type="submit"]` or button containing text "Sign In"
5. **MFA / OTP:** VFS may send an OTP to the registered email. If an OTP field appears
   (`input[name="otp"]` or similar), the bot must pause and wait for manual input via
   the dashboard captcha/OTP modal.
6. **Success indicator:** Redirect to dashboard URL containing `/dashboard` or `/home`

### Known Issues
- VFS uses Cloudflare bot protection on the login page — stealth mode + residential
  proxy from Angola or destination country is required.
- Session cookies expire after ~30 minutes of inactivity. `sessionStore.ts` handles
  cookie persistence to avoid full re-login on each run.

---

## Slot Availability Endpoint

> **⚠️ Note:** The exact endpoint below is a best-guess from network capture patterns.
> It must be verified by opening DevTools → Network tab on the appointment calendar page.

```
GET https://visa.vfsglobal.com/ago/bra/en/schedule-appointment/get-slots
Query params:
  visaCategory=<visa type string>
  country=AGO
```

**Expected response (example):**
```json
{
  "slots": [
    { "date": "2026-04-15", "time": "09:00" },
    { "date": "2026-04-15", "time": "10:30" }
  ]
}
```

### Verification Steps
1. Open Chrome DevTools → Network tab
2. Navigate to `https://visa.vfsglobal.com/ago/bra/en/schedule-appointment`
3. Click on a date in the calendar widget
4. Filter network requests by XHR/Fetch
5. Identify the request that returns available time slots
6. Document: URL, method, headers, query params, response shape

---

## Appointment Booking Flow

### Step 1 — Navigate to appointment page
```
GET https://visa.vfsglobal.com/ago/bra/en/schedule-appointment
```

### Step 2 — Select visa category
- Dropdown selector: `select[name="typeOfVisaId"]` or `mat-select` Angular component
- Value: visa type code (e.g. `"Business"`, `"Tourist"`)

### Step 3 — Select date
- Calendar widget renders available dates
- Click the desired date cell; selector varies by calendar library
- Common pattern: `td[data-date="YYYY-MM-DD"]` or `button[aria-label*="April 15"]`

### Step 4 — Select time slot
- After date selection, time slots appear as buttons or radio inputs
- Selector: `button.time-slot` or `input[type="radio"][value="09:00"]`

### Step 5 — Fill applicant form
See `src/modules/engine/vfs/vfs.formFiller.ts` for field mapping.

| Field | Selector | Value source |
|-------|----------|--------------|
| First name | `input[name="firstName"]` | `profile.fullName.split(' ')[0]` |
| Last name | `input[name="lastName"]` | `profile.fullName.split(' ').slice(1).join(' ')` |
| Email | `input[name="emailAddress"]` | `profile.email` |
| Phone | `input[name="contactNumber"]` | `profile.phone` |
| Passport number | `input[name="passportNumber"]` | `profile.passportNumber` (decrypted) |
| Date of birth | `input[name="dateOfBirth"]` | `profile.dob` |
| Passport expiry | `input[name="passportExpiry"]` | `profile.passportExpiry` |
| Nationality | `select[name="nationality"]` | `profile.nationality` |

> **⚠️ Selectors must be verified** against the live VFS Brazil page. Update via the
> `vfs.selectors` settings key which is loaded by `engine.service.ts` at runtime.

### Step 6 — CAPTCHA
- If reCAPTCHA v2 is present, `captcha.service.ts` detects the `data-sitekey` attribute
  and resolves via 2Captcha API (if configured) or manual dashboard modal.
- Token is injected into `#g-recaptcha-response` textarea.

### Step 7 — Submit
- Click `button[type="submit"]` or button with text "Book Appointment"
- Wait for confirmation page containing "Appointment Reference" or confirmation number

### Step 8 — Extract confirmation number
- Selector: `span.confirmation-number`, `#confirmationNumber`, or text pattern `[A-Z]{3}\d{6,}`
- This value is stored in `Booking.confirmationNo` and sent via Telegram/Email/Push

---

## CAPTCHA Type

- **Primary:** reCAPTCHA v2 (token injection)
- **Fallback:** Manual solve via dashboard modal (5-minute timeout)

---

## Payment

Payment is **out of scope for Phase 1**. The bot stops after appointment confirmation
and notifies the user to complete payment manually if required.

---

## Known Selectors (to verify)

All selectors stored in Settings under key `vfs.selectors` and can be updated
without code changes via `PUT /api/settings`:

```json
{
  "vfs.selectors": {
    "loginEmail": "input[type='email']",
    "loginPassword": "input[type='password']",
    "loginSubmit": "button[type='submit']",
    "visaCategorySelect": "select[name='typeOfVisaId']",
    "firstNameInput": "input[name='firstName']",
    "lastNameInput": "input[name='lastName']",
    "emailInput": "input[name='emailAddress']",
    "phoneInput": "input[name='contactNumber']",
    "passportInput": "input[name='passportNumber']",
    "dobInput": "input[name='dateOfBirth']",
    "confirmButton": "button[type='submit']",
    "confirmationSelector": ".confirmation-number"
  }
}
```
