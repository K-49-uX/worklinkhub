# WorkLinkHub Kakuma

WorkLinkHub Kakuma connects residents with jobs, training, and volunteer opportunities in Kakuma.

## Project phase status

The project has nine phases. Phases 1–8 are complete. Phase 9 is in progress while the final demo flow is prepared and verified.

### Phase 1 — Backend foundation

- Set up the Express and MongoDB backend, API health endpoint, authentication, and role-based access.
- Added the initial account registration and login flows for residents and organizations.

### Phase 2 — API features

- Added resident profiles, opportunities, follows, notifications, interests, and bookmarks.
- Added organization profiles, plans, subscriptions, opportunity management, interested-resident data, and payment requests.
- Added super-admin endpoints for statistics, organization management, payment processing, users, and opportunity moderation.

### Phase 3 — Web foundation and organization workflows

- Built the React/Vite web application with public landing, resident, organization, and admin routes.
- Added organization opportunity management, interested-resident views, and subscription/payment history.
- Added public summary and plan data to support the landing page.
- Added server-side admin payment search by payment reference or organization name so the web payment search works across pages.

### Phase 4 — Mobile foundation

- Built the Expo/React Native application with role-based navigation and resident, organization, and admin screens.
- Added authentication, opportunity browsing/details, following, notifications, saved opportunities, profiles, and organization/admin dashboards.
- Resolved the mobile dependency compatibility issues and added the required native peer dependencies.
- Made the signed-out landing screen the initial auth route, connected login/register links, added a lazy-screen loading fallback, and kept new organization accounts on the pending-approval screen.
- Improved resident browsing with category filters, refresh behavior, dashboard shortcuts, and saved/following/notification navigation.
- Added organization opportunity create, edit, status, and delete actions; added a modal for viewing interested residents and their profile details.
- Completed organization payment requests with a working plan picker, validation, save feedback, and updated payment history; connected organization profile editing to the correct self-profile API endpoint.
- Synchronized resident profile name changes with shared auth state and local storage, and added profile-load retry handling.

### Phase 5 — Testing and QA

- Added backend and web regression coverage and repeatedly validated the Android JavaScript bundle.
- Configured Expo-compatible Jest and React Native Testing Library for mobile; added tests for profile saving/account-name synchronization, profile-load retry, organization payment requests, interested-resident details, admin subscription assignment, and payment confirmation.
- Checked the Expo dependency configuration with Expo Doctor.
- See **Verification status** below for the latest results and remaining device-level checks.

### Phase 6 — Admin dashboard and operations

- Expanded the web super-admin dashboard with metrics, charts, and pending organization/payment summaries.
- Added mobile organization status and subscription-plan controls, with payment search and pagination.
- Fixed mobile user deletion confirmation and removed an invalid admin opportunity status action.

### Phase 7 — Web polish and performance

- Improved responsive organization/admin navigation, active-page and accessibility behavior, and loading feedback.
- Added route-based lazy loading to the web app, reducing the entry bundle and removing the large-chunk warning.
- Added focused tests for the responsive dashboard navigation.

### Phase 8 — Mobile app

- Implemented the Expo setup and consistent mobile styling, authentication, and role-based navigation.
- Completed Discover/Browse, opportunity detail, organization detail, follow, saved, alerts/notifications, and resident profile workflows.
- Added mobile organization and admin workflows, including opportunity management, interested residents, subscriptions, payments, and account moderation.
- Added mobile interaction tests and validated the Android JavaScript bundle and Expo dependencies.
- Fixed mobile organization and super-admin role routing so their implemented dashboards open instead of redirecting to a website-only message.
- Added an emulator-compatible API default (`10.0.2.2`) and kept the environment setting configurable for physical devices.
- Connected and launched the app on the available `Medium_Phone` Android emulator through Expo Go; the signed-out WorkLinkHub landing screen rendered successfully.

### Phase 9 — Final (in progress)

- Updated the project README and added a local role-based walkthrough in [DEMO.md](./DEMO.md).
- Reviewed app entry points and demo behavior. No unrelated code was removed without clear evidence that it was unused.
- Fixed the public website’s empty-plans message so a successful but empty plans response is not described as still loading.
- Verified the public landing page and login form in a browser, and verified the API health, summary, and plans endpoints.
- The exact Section 15 steps are not present in the workspace. The current configured database contains only one resident and no organizations, opportunities, or plans; the demo seeder deletes all collections, so it was not run against that database. The official end-to-end demo remains pending the source steps and a disposable seeded database.

### Verification status

- Backend: `npm test` — 28 tests passed in the latest full run.
- Web: `npm test` — 2 tests passed; `npm run build` succeeded.
- Mobile: `npm test` — 7 tests passed across 6 suites; Android export with `npx expo export --platform android --clear` succeeded.
- Emulator: the `Medium_Phone` Android emulator and Expo Go are connected, Metro is reachable, and the signed-out WorkLinkHub landing screen rendered successfully. Android API requests use `10.0.2.2`.
- Expo Doctor passed 19/20 local checks after Android native prebuild. The remaining native-project check recommends ensuring app config is synced; Android config was regenerated with `npx expo prebuild --platform android --no-install`. Network-based Expo Doctor validation can still depend on Expo API connectivity.
- The latest mobile dependency install reports 22 npm audit advisories (moderate and above); no forced audit fix was applied.
- Live demo verification: public website and login page render; backend health returns `ok`. The configured database currently has no demo organizations, plans, or opportunities.

## Mobile setup (Phase 8)

1. Install Node.js 20 or newer.
2. In `mobile`, copy `.env.example` to `.env`. For the Android emulator, use `http://10.0.2.2:5000/api`; for a physical device, use your computer's reachable LAN address.
3. Run `npm install`.
4. Run `npx expo start` and open the Expo Go app on your device or emulator.

The mobile app uses React Native + Expo with React Navigation, and connects to the same backend API as the web app. It includes authentication (login, resident register, organization register), resident browsing/opportunity details/following/notifications/saved/profile, organization dashboard/opportunities/profile/payments, and admin dashboard/organizations/users/payments/opportunities.

## Testing (Phase 5)

Backend tests use Jest + Supertest with an in-memory MongoDB (mongodb-memory-server).

```powershell
# Run backend tests
cd backend
npm test
```

Web tests use Vitest + React Testing Library. Mobile tests use Jest with the Expo preset and React Native Testing Library.

```powershell
# Run mobile tests
cd mobile
npm test
```

## Backend setup

1. Install Node.js 20 or newer and run MongoDB locally, or create a MongoDB Atlas database.
2. In `backend`, copy `.env.example` to `.env` and set `MONGO_URI` and a private `JWT_SECRET`.
3. Run `npm install`.
4. Run `npm run seed` to add the demo super admin and plans.
5. Run `npm run dev` and open `http://localhost:5000/api/health`.

`npm run seed` clears and rebuilds the configured database with demo data. Use it only with a development database. The seeded account emails and passwords are available in the sign-in page's Demo accounts panel when `VITE_SHOW_DEMO_ACCOUNTS=true` is set in `web/.env`.

## Phase 1 API

All endpoints use the `/api` base path and JSON.

- `GET /health` — service health
- `POST /auth/register` — create a resident (`name`, `email`, `password`)
- `POST /auth/register-org` — create an organization account and pending organization
- `POST /auth/login` — login
- `GET /auth/me` — current account; requires `Authorization: Bearer <token>`

Other endpoints added in Phase 2:

- Opportunities: `GET /opportunities`, `/opportunities/following`, `/opportunities/:id`; organization `POST /opportunities`, `PUT|DELETE /opportunities/:id`, `PATCH /opportunities/:id/status`
- Organizations: `GET|PUT /organization/me`, `/organization/stats`, `/organization/followers/count`, `/organization/opportunities`, `/organization/opportunities/:id/interested`, `/organization/payments`, `POST /organization/payments`; public `GET /organizations/:id`; `GET /plans`
- Resident: profile `GET|PUT /resident/profile`; follows `GET /follows`, `POST|DELETE /follows/:orgId`; notifications `GET /notifications`, `/notifications/unread-count`, `PATCH /notifications/:id/read`, `/notifications/read-all`; interests `GET /interests`, `POST|DELETE /interests/:oppId`; bookmarks `GET /bookmarks`, `POST|DELETE /bookmarks/:oppId`
- Admin: `/admin/stats`, `/admin/organizations`, `/admin/payments`, `/admin/users`, `/admin/opportunities` with the PATCH/DELETE actions described in the build specification.

Example PowerShell requests after starting the API:

```powershell
Invoke-RestMethod http://localhost:5000/api/health
$ResidentPassword = Read-Host 'Choose a password'
Invoke-RestMethod -Method Post http://localhost:5000/api/auth/register -ContentType 'application/json' -Body (@{ name = 'Demo Resident'; email = 'demo@example.test'; password = $ResidentPassword } | ConvertTo-Json)
```

For authenticated calls, save the returned token and set `Authorization: Bearer <token>`. Examples using curl:

```sh
curl http://localhost:5000/api/plans
curl -H "Authorization: Bearer TOKEN" "http://localhost:5000/api/opportunities?page=1&limit=10"
curl -H "Authorization: Bearer TOKEN" http://localhost:5000/api/admin/stats
curl -X POST http://localhost:5000/api/follows/ORGANIZATION_ID -H "Authorization: Bearer TOKEN"
curl -X POST http://localhost:5000/api/opportunities -H "Authorization: Bearer TOKEN" -H "Content-Type: application/json" -d '{"title":"Community garden helper","category":"volunteer","description":"Help care for the garden.","requirements":["Interest in gardening"],"howToApply":"Visit our office."}'
```

## Web setup (Phase 3)

1. In `web`, copy `.env.example` to `.env` if the API is not running at `http://localhost:5000/api`.
2. Run `npm install`.
3. Run `npm run dev` and open the printed local URL.

The dedicated website super-admin sign-in page is available at `/admin/login`. To show the seeded account picker on `/login` and `/admin/login`, set `VITE_SHOW_DEMO_ACCOUNTS=true` in `web/.env` before starting or building Vite.

The landing page uses the public `GET /api/public/summary` endpoint for counters and latest opportunities, and `GET /api/plans` for plan cards. The summary endpoint is public to support the public landing page.
