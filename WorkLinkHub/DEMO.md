# WorkLinkHub local demo

This is a practical local walkthrough based on the flows implemented in the app. The original build-spec Section 15 was not included in the workspace, so these steps are not claimed to be an exact reproduction of that section.

## Important database warning

The demo accounts and sample content are created by `backend/seed.js`. **Seeding deletes all existing application records in the database configured by `backend/.env`.** Use it only with a disposable development database. Do not run it against production or any database containing data you need.

Seeded accounts:

| Role | Seeded email accounts |
| --- | --- |
| Super admin | `admin@worklinkhub.test` |
| Organizations 1–5 | `org1@worklinkhub.test` … `org5@worklinkhub.test` |
| Residents 1–12 | `resident1@worklinkhub.test` … `resident12@worklinkhub.test` |

Enable `VITE_SHOW_DEMO_ACCOUNTS=true` in `web/.env` to show account buttons on the website login pages. Selecting an account fills its email and password into the form.

`org5` starts pending approval; the first four organizations are active. Seed data includes example opportunities, pending payments, resident interests, follows, bookmarks, and notifications.

## Start the apps

Open separate PowerShell terminals:

```powershell
# Terminal 1 â€” backend, after configuring backend/.env for a disposable database
cd C:\Users\Student\Desktop\WORKLINKHUB\WorkLinkHub\backend
npm run seed
npm run dev
```

```powershell
# Terminal 2 â€” web
cd C:\Users\Student\Desktop\WORKLINKHUB\WorkLinkHub\web
npm run dev
```

```powershell
# Terminal 3 â€” Android emulator app
cd C:\Users\Student\Desktop\WORKLINKHUB\WorkLinkHub\mobile
npx expo start --android
```

Open the web URL printed by Vite (normally `http://localhost:5173`). The mobile emulator should use `http://10.0.2.2:5000/api` to reach the host computer's backend; for a physical device, set `EXPO_PUBLIC_API_URL` to the computer's reachable LAN address.

## Demo flow

1. **Public pages:** open the web landing page. Check the opportunity, organization, and resident counts, browse the latest opportunities, and open the About, FAQ, and Contact pages.
2. **Admin review:** sign in as the super admin. Open Organizations, find New Dawn Support Group (`org5`), approve it, and assign an active plan.
3. **Organization workflow:** sign in as `org5`. Complete the organization profile and create an opportunity with a title, category, description, requirements, location, deadline, and application instructions.
4. **Resident workflow:** on web or mobile, sign in as `resident12`. Browse and filter opportunities, open the new opportunity, follow the organization, save the opportunity, and express interest.
5. **Organization follow-up:** sign back in as `org5`, open the opportunity's interested-resident list, and confirm the resident's submitted details are visible.
6. **Admin payments:** sign in as admin, open Payments, and review the pending seeded payment requests. Confirm or reject a request to demonstrate payment moderation.
7. **Resident updates:** return to `resident12` and check saved opportunities, following, and notifications.

## Verification notes

- The seed command is destructive; only use it with a disposable database.
- The public web landing page and login form were browser-checked, the public API endpoints responded, and the mobile landing screen was opened and scrolled on the Android emulator.
- The full authenticated demo above has not been run against the current configured database because it has no seeded organizations, opportunities, or plans. The exact build-spec Section 15 steps are also unavailable; provide that section to verify the required demo precisely.

