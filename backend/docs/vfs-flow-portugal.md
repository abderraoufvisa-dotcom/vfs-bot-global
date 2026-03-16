# VFS Global Flow — Angola → Portugal (AGO → PRT)

**Route:** `https://visa.vfsglobal.com/ago/prt/`  
**Status:** Placeholder — requires live reverse engineering against real site  
**Last updated:** 2026-03-16

---

## Overview

VFS Global Angola-Portugal appointments follow the same VFS portal architecture as the
Brazil route but may have different visa categories, form fields, and CAPTCHA behaviour.

---

## Authentication Flow

1. **Landing page:** `https://visa.vfsglobal.com/ago/prt/en/`
2. **Sign In URL:** `https://visa.vfsglobal.com/ago/prt/en/signin`
3. **Fields:** Same as Brazil route — `input[type="email"]` + `input[type="password"]`
4. **MFA / OTP:** Same handling as Brazil (pause bot, wait for manual OTP input)
5. **Success indicator:** URL contains `/dashboard` or `/home`

---

## Slot Availability Endpoint

> **⚠️ Must be verified** via DevTools Network capture on the live site.

```
GET https://visa.vfsglobal.com/ago/prt/en/schedule-appointment/get-slots
Query params:
  visaCategory=<visa type string>
  country=AGO
```

**Response shape expected to match Brazil route:**
```json
{ "slots": [{ "date": "YYYY-MM-DD", "time": "HH:MM" }] }
```

---

## Appointment Booking Flow

Same general flow as Brazil. Key differences to verify:

| Aspect | Brazil | Portugal |
|--------|--------|----------|
| Visa categories | Tourist, Business, … | Tourist, Student, Work, Family Reunification, … |
| Form fields | Standard set | May include `purpose of visit`, `sponsor details` |
| CAPTCHA | reCAPTCHA v2 | reCAPTCHA v2 (same) |
| Calendar widget | Angular Material date picker | Same or similar |
| Availability | Low — high demand route | Very low — most in-demand Angola route |

---

## Known Visa Categories (Portugal)

These must be verified on the live site. Common categories for Angola→Portugal:

- `"Short Stay Visa"` (Schengen / up to 90 days)
- `"Long Stay Visa — Work"` (D-type)
- `"Long Stay Visa — Student"`
- `"Long Stay Visa — Family Reunification"`
- `"Long Stay Visa — Highly Qualified Activity (Tech Visa)"`

---

## Applicant Form Fields

| Field | Expected Selector | Notes |
|-------|------------------|-------|
| First name | `input[name="firstName"]` | Same as Brazil |
| Last name | `input[name="lastName"]` | Same as Brazil |
| Email | `input[name="emailAddress"]` | Same as Brazil |
| Phone | `input[name="contactNumber"]` | Same as Brazil |
| Passport number | `input[name="passportNumber"]` | Same as Brazil |
| Date of birth | `input[name="dateOfBirth"]` | Same as Brazil |
| Passport expiry | `input[name="passportExpiry"]` | Same as Brazil |
| Nationality | `select[name="nationality"]` | Same as Brazil |

> Selectors configurable at runtime via `vfs.selectors` Settings key.

---

## Portugal-Specific Notes

- **High demand:** Portugal slots release unpredictably — monitor at 5–10 s interval.
- **Bot detection:** VFS Portugal may enforce stricter Cloudflare checks. Ensure
  residential proxy with Angola egress IP is active.
- **OTP email:** Some Portuguese visa categories require email OTP verification.
  The manual OTP modal in the dashboard handles this.

---

## Reverse Engineering Steps (TODO)

1. Open a real browser with a valid VFS Angola account
2. Navigate to `https://visa.vfsglobal.com/ago/prt/en/schedule-appointment`
3. Open DevTools → Network tab → filter by XHR/Fetch
4. Click through the calendar to find the slots API call
5. Document: exact URL, headers (esp. `X-Api-Key`, `Authorization`, cookies), params, response
6. Fill the appointment form and intercept each field name
7. Note the confirmation number format
8. Update this document and `vfs.selectors` settings
