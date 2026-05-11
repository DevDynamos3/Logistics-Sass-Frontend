# Frontend Audit — `Logistics-Sass-Frontend`

> Audit produced as input to the Turborepo migration plan (driver-app first).
>
> Repo layout note: the actual sibling directories on disk are `Logistics-Saas/` (backend) and `Logistics-Sass-Frontend/` (frontend, note the double-s typo in the folder name). The task brief used `logistics-saas` / `logistics-saas-frontend`; this audit uses the names as they appear on disk.
>
> Backend route enumeration was done by grepping `[Route(`, `[HttpGet`, `[HttpPost`, `[HttpPut`, `[HttpDelete`, `[HttpPatch` under `Logistics-Saas/src/Api/FleetCore.Api/Controllers/`. Those grep results — not the bullet list in the task brief — are the source of truth for the "current backend route" column.

---

## 1. Tech Stack & Build Setup

| Item | Value |
|---|---|
| Framework | Next.js **16.1.6** (App Router; React Compiler enabled in `next.config.js`) |
| React | **19.2.3** |
| Language | **JavaScript (.jsx)** — no TypeScript files in `src/`. `typescript` and `@types/*` are listed as devDependencies but unused. `jsconfig.json` only sets the `@/*` path alias. |
| Routing | Next.js App Router (filesystem routes under `src/app/`). No external router. |
| State management | **React `useState`/`useEffect` + a single `AuthContext`**. No Redux, Zustand, React Query, SWR, or similar. |
| HTTP client | Hand-rolled `fetch` wrapper at [src/lib/api.js](src/lib/api.js) (`api.get/post/put/delete`), with a per-feature facade at [src/lib/logisticsApi.js](src/lib/logisticsApi.js). |
| UI library / styling | **Tailwind CSS v4** (via `@tailwindcss/postcss`) with `@config "../../tailwind.config.js"` for the v3-style config. `clsx` + `tailwind-merge` available. `lucide-react` for icons. `framer-motion` for animation. `react-hot-toast` for toasts. `recharts` for charts (admin). No shadcn, MUI, styled-components, or CSS Modules. |
| SignalR client | **`@microsoft/signalr` ^10.0.0**, wired in [src/lib/realtime.js](src/lib/realtime.js) and consumed via [src/lib/hooks/useBroadcastHub.js](src/lib/hooks/useBroadcastHub.js). Bound only on the driver home and driver requests pages. |
| Maps | `leaflet` + `react-leaflet` (currently only `leaflet` is used directly inside [src/components/DriverMap.jsx](src/components/DriverMap.jsx) — `react-leaflet` is installed but unused). |
| Theme | `next-themes` 0.4.6 in class mode, wrapped by [src/components/ThemeProvider.jsx](src/components/ThemeProvider.jsx). |
| Lint / format / test | ESLint 9 with `eslint-config-next/core-web-vitals` ([eslint.config.js](eslint.config.js)). **No Prettier config. No Jest/Vitest/Playwright/Cypress. No `tests/` directory. No `test`/`lint:fix`/`format` script.** Only `dev`, `build`, `start`, `lint`. |
| Environment variables | **No `.env*` files committed and none present locally.** The only env reference is `process.env.NEXT_PUBLIC_API_BASE_URL` in [src/lib/api.js:4](src/lib/api.js#L4). Default fallback: `http://fleet-api.runasp.net`. |

---

## 2. Top-Level Folder Structure

```
src/
├── app/                            ← Next.js App Router routes (one folder per URL segment)
│   ├── layout.jsx                  ← Root layout: ThemeProvider + AuthProvider + Toaster
│   ├── page.jsx                    ← Splash screen → routes to /auth, /onboarding, or /app
│   ├── globals.css                 ← Tailwind base + dark-mode tokens + green-utility overrides
│   ├── app/                        ← Authenticated entry shim that redirects to dashboard route
│   ├── auth/                       ← Re-exports /login (single source)
│   ├── login/                      ← Driver-styled login page
│   ├── signup/                     ← Account-type chooser + customer + driver signup forms
│   ├── forgot-password/, reset-password/, verify-email/  ← Static-form auth screens
│   ├── onboarding/                 ← 3-step marketing carousel (generic + driver variant)
│   ├── customer/                   ← Customer area (~13 screens; orders, wallet, requests, rides, track, addresses, etc.)
│   ├── create-load-request/       ← Standalone customer create-request page
│   ├── driver/                     ← Driver area (home, requests, rides/[id], wallet, profile, tasks)
│   └── super-admin/                ← Admin/SuperAdmin/OrgAdmin area (drivers, organizations, units, rides, payments, outbox, analytics, settings)
├── components/                     ← Shared React components
│   ├── ApiErrorMessage.jsx         ← Renders ProblemDetails-shaped errors
│   ├── BackButton.jsx              ← Themed back button (motion)
│   ├── DriverMap.jsx               ← Leaflet map (driver/dropoff/pickup pins, polyline)
│   ├── RouteGuard.jsx              ← Auth + role guard wrapper (the only role guard in the app)
│   ├── SplashScreen.jsx            ← Brand splash
│   ├── ThemeProvider.jsx           ← `next-themes` wrapper
│   └── onboarding/OnboardingLayout.jsx
├── context/
│   └── AuthContext.jsx             ← The only React context; holds session in cookies
└── lib/
    ├── api.js                      ← fetch wrapper with token attach + 401 refresh-token retry
    ├── auth.js                     ← role helpers (isDriver/isAdmin/...) and dashboard router
    ├── logisticsApi.js             ← Per-feature endpoint facade (login, drivers, jobs, etc.)
    ├── onboarding.js               ← Cookie-backed "has user finished onboarding" check
    ├── realtime.js                 ← SignalR hub builder + group join helpers
    ├── routeMap.js                 ← Static catalogue of frontend routes per audience (unused at runtime)
    └── hooks/
        ├── useBroadcastHub.js      ← Subscribes to delivery-request broadcast events
        └── useDriverLocation.js    ← Watches geolocation, publishes every 30s
```

---

## 3. Screen Inventory

Every `page.jsx` under `src/app/`. "Audience" follows the role guard or the role implied by the screen content; **Audience: Stale** means the screen exists but its primary backend calls are broken under the current API (see §6). "Backend endpoints called" lists the *intended* call (frontend path); see §6 for the actual current backend route.

| Route | File | Audience | Status | Backend endpoints called | Notes |
|---|---|---|---|---|---|
| `/` | [src/app/page.jsx](src/app/page.jsx) | Shared | Working | none | Splash → routes to `/auth`, `/onboarding/step-1`, or `/app` |
| `/app` | [src/app/app/page.jsx](src/app/app/page.jsx) | Shared | Working | none | Auth gate → calls `getDashboardRoute(user)` |
| `/auth` | [src/app/auth/page.jsx](src/app/auth/page.jsx) | Shared | Working | n/a | One-line re-export of `/login` |
| `/login` | [src/app/login/page.jsx](src/app/login/page.jsx) | Shared | Stale | `POST /api/account/login` | Branded "LoadLink"/orange. `login()` from `AuthContext` calls `logisticsApi.login`. |
| `/signup` | [src/app/signup/page.jsx](src/app/signup/page.jsx) | Shared | Working | none | Account-type chooser only |
| `/signup/customer` | [src/app/signup/customer/page.jsx](src/app/signup/customer/page.jsx) | Customer | Stale | `POST /api/account/signup` | |
| `/signup/driver` | [src/app/signup/driver/page.jsx](src/app/signup/driver/page.jsx) | Driver | Stale | `POST /api/account/driver-signup`, `GET /api/organizations/public`, `GET /api/organizations/{orgId}/units/public` | Both org-listing endpoints are stale (§6). |
| `/forgot-password` | [src/app/forgot-password/page.jsx](src/app/forgot-password/page.jsx) | Shared | Stale | `POST /api/account/forgot-password` | No backend equivalent. |
| `/reset-password` | [src/app/reset-password/page.jsx](src/app/reset-password/page.jsx) | Shared | Stale | `POST /api/account/reset-password` | No backend equivalent. |
| `/verify-email` | [src/app/verify-email/page.jsx](src/app/verify-email/page.jsx) | Shared | Stale | `POST /api/account/verify-email` | No backend equivalent. |
| `/onboarding/step-1..3` | [src/app/onboarding/step-{1,2,3}/page.jsx](src/app/onboarding/step-1/page.jsx) | Shared | Working | none | Static marketing screens. |
| `/onboarding/driver/step-1..3` | [src/app/onboarding/driver/step-{1,2,3}/page.jsx](src/app/onboarding/driver/step-1/page.jsx) | Driver | Working | none | One-line re-exports of generic onboarding pages. |
| `/driver` | [src/app/driver/page.jsx](src/app/driver/page.jsx) | Driver | **Stale** | `GET /api/drivers/me` (used as home summary), `POST /api/drivers/location`, `POST /api/drivers/offline` | Connects to broadcast hub. Method+path mismatches; see §6. |
| `/driver/requests` | [src/app/driver/requests/page.jsx](src/app/driver/requests/page.jsx) | Driver | **Stale** | `GET /api/drivers/nearby-requests`, `POST /api/drivers/respond/{id}` | Counter-offer modal; backend has `/nearby-jobs` and a different `respond` shape. |
| `/driver/rides/[id]` | [src/app/driver/rides/[id]/page.jsx](src/app/driver/rides/[id]/page.jsx) | Driver | **Stale** | `GET /api/drivers/rides/active`, `POST /api/rides/{id}/location`, `POST /api/rides/{id}/confirm-delivery`, `POST /api/rides/{id}/cancel` | All four endpoints are removed; backend uses `/api/jobs/...`. |
| `/driver/wallet` | [src/app/driver/wallet/page.jsx](src/app/driver/wallet/page.jsx) | Driver | **Stale** | `GET /api/drivers/wallet`, `GET /api/drivers/earnings`, `POST /api/drivers/withdraw` | Endpoints moved to `/api/wallet/*`. Withdrawal payload also differs (§6). |
| `/driver/profile` | [src/app/driver/profile/page.jsx](src/app/driver/profile/page.jsx) | Driver | Partly stale | `getDriverById(id)`, `getAdminDrivers()` | `getDriverById` calls admin-only `/api/admin/drivers` and filters in-memory — fails for non-admin tokens (driver JWT lacks Admin role). |
| `/driver/profile/edit` | [src/app/driver/profile/edit/page.jsx](src/app/driver/profile/edit/page.jsx) | Driver | WIP | `getDriverById(id)` | Read-only — submit handler shows "API not available" toast; no PUT call. |
| `/driver/profile/verification-documents` | [src/app/driver/profile/verification-documents/page.jsx](src/app/driver/profile/verification-documents/page.jsx) | Driver | WIP | `getDriverById(id)` | Document upload UI is mock; no upload endpoint called. |
| `/driver/tasks/confirm` | [src/app/driver/tasks/confirm/page.jsx](src/app/driver/tasks/confirm/page.jsx) | Driver | Unused / WIP | `getDriverById(id)`, `getDrivers()` | Not linked from any layout/nav. OTP confirmation UI is mock. |
| `/driver/tasks/completed` | [src/app/driver/tasks/completed/page.jsx](src/app/driver/tasks/completed/page.jsx) | Driver | Unused / WIP | `getDriverById(id)`, `getDrivers()` | Not linked from any layout/nav. |
| `/customer` | [src/app/customer/page.jsx](src/app/customer/page.jsx) | Customer | **Stale (stub data)** | `getOrganizationsWithDetails()`, `getDrivers()` | `getOrganizationsWithDetails` is a stub returning `[]` ([logisticsApi.js:78](src/lib/logisticsApi.js#L78)); dashboard renders all zeros. |
| `/create-load-request` | [src/app/create-load-request/page.jsx](src/app/create-load-request/page.jsx) | Customer | Stale | `POST /api/delivery-requests` | Path is now `/api/load/requests`; payload shape also evolved. |
| `/customer/orders` | [src/app/customer/orders/page.jsx](src/app/customer/orders/page.jsx) | Customer | Stale | `GET /api/rides/history` | No `/rides` controller in backend. |
| `/customer/orders/filters` | [src/app/customer/orders/filters/page.jsx](src/app/customer/orders/filters/page.jsx) | Customer | Working | none | UI-only filter screen. |
| `/customer/requests/[id]` | [src/app/customer/requests/[id]/page.jsx](src/app/customer/requests/[id]/page.jsx) | Customer | Stale | `GET /api/delivery-requests/{id}/responses`, `POST /api/delivery-requests/{id}/accept/{driverId}`, `POST /api/delivery-requests/{id}/cancel` | First two are removed; cancel moved to `/api/load/requests/{id}/cancel`. |
| `/customer/rides/[id]` | [src/app/customer/rides/[id]/page.jsx](src/app/customer/rides/[id]/page.jsx) | Customer | Stale | `GET /api/rides/history`, `POST /api/rides/{id}/confirm-delivery`, `POST /api/rides/{id}/cancel` | |
| `/customer/rides/[id]/pay` | [src/app/customer/rides/[id]/pay/page.jsx](src/app/customer/rides/[id]/pay/page.jsx) | Customer | Stale | `POST /api/rides/{id}/pay` | |
| `/customer/track/[shipmentId]` | [src/app/customer/track/[shipmentId]/page.jsx](src/app/customer/track/[shipmentId]/page.jsx) | Customer | **Stale (stub data)** | `getDrivers()`, `getOrganizationsWithDetails()` | Same stub problem; map data fabricated. |
| `/customer/shipment/review` | [src/app/customer/shipment/review/page.jsx](src/app/customer/shipment/review/page.jsx) | Customer | **Stale (stub data)** | `getOrganizationsWithDetails()`, `getDrivers()` | |
| `/customer/wallet` | [src/app/customer/wallet/page.jsx](src/app/customer/wallet/page.jsx) | Customer | Mockup | `getDrivers()`, `getOrganizationsWithDetails()` | No customer wallet endpoint exists in backend; numbers are derived locally. |
| `/customer/payment-methods` | [src/app/customer/payment-methods/page.jsx](src/app/customer/payment-methods/page.jsx) | Customer | Working (mock) | none | Static UI. |
| `/customer/payment-methods/new-card` | [src/app/customer/payment-methods/new-card/page.jsx](src/app/customer/payment-methods/new-card/page.jsx) | Customer | Working (mock) | none | Static UI. |
| `/customer/payment-methods/success` | [src/app/customer/payment-methods/success/page.jsx](src/app/customer/payment-methods/success/page.jsx) | Customer | Working | none | |
| `/customer/addresses/saved` | [src/app/customer/addresses/saved/page.jsx](src/app/customer/addresses/saved/page.jsx) | Customer | Working (mock) | none | Address book UI; no backend. |
| `/customer/addresses/saved-v2` | [src/app/customer/addresses/saved-v2/page.jsx](src/app/customer/addresses/saved-v2/page.jsx) | Customer | Unused | none | Duplicate variant of `saved`. |
| `/customer/addresses/delete` | [src/app/customer/addresses/delete/page.jsx](src/app/customer/addresses/delete/page.jsx) | Customer | Working (mock) | none | |
| `/customer/profile/settings` | [src/app/customer/profile/settings/page.jsx](src/app/customer/profile/settings/page.jsx) | Customer | Working (mock) | none | |
| `/customer/rate-delivery` | [src/app/customer/rate-delivery/page.jsx](src/app/customer/rate-delivery/page.jsx) | Customer | Stale | `getDrivers()` | Submit handler not wired (no `POST /api/reviews` call observed). |
| `/customer/report-issue` | [src/app/customer/report-issue/page.jsx](src/app/customer/report-issue/page.jsx) | Customer | Working (mock) | `getOrganizationsWithDetails()` | Just lists orgs to populate a dropdown. |
| `/customer/report-issue/submitted` | [src/app/customer/report-issue/submitted/page.jsx](src/app/customer/report-issue/submitted/page.jsx) | Customer | Working | none | |
| `/customer/support` | [src/app/customer/support/page.jsx](src/app/customer/support/page.jsx) | Customer | Working (mock) | none | |
| `/super-admin` | [src/app/super-admin/page.jsx](src/app/super-admin/page.jsx) | Admin/OrgAdmin | Partly stale | `getAdminDrivers()`, `getAdminRides()`, `getAdminPayments()`, `resolveRideDispute(...)`, `retryOutbox(...)` | `getAdminDrivers` works; the others hit removed admin endpoints. |
| `/super-admin/drivers` | [src/app/super-admin/drivers/page.jsx](src/app/super-admin/drivers/page.jsx) | Admin | Working | `GET /api/admin/drivers` | One of the few endpoints that exists. |
| `/super-admin/drivers/[id]` | [src/app/super-admin/drivers/[id]/page.jsx](src/app/super-admin/drivers/[id]/page.jsx) | Admin | Working | `GET /api/admin/drivers` (filtered client-side) | |
| `/super-admin/drivers/new` | [src/app/super-admin/drivers/new/page.jsx](src/app/super-admin/drivers/new/page.jsx) | Admin | Stale | `getPublicOrganizations()`, `registerDriver(...)` | Both stale (§6). |
| `/super-admin/organizations` | [src/app/super-admin/organizations/page.jsx](src/app/super-admin/organizations/page.jsx) | Admin | **Broken** | `getOrganizationsWithDetails()` | Stub returns `[]`. |
| `/super-admin/organizations/[id]` | [src/app/super-admin/organizations/[id]/page.jsx](src/app/super-admin/organizations/[id]/page.jsx) | Admin | **Broken** | `getOrganizationById(...)`, `addUnitToOrganization(...)` | `getOrganizationById` is **not defined** in [logisticsApi.js](src/lib/logisticsApi.js) — page throws on mount. |
| `/super-admin/organizations/new` | [src/app/super-admin/organizations/new/page.jsx](src/app/super-admin/organizations/new/page.jsx) | Admin | **Broken** | `registerOrganization(...)` | `registerOrganization` is **not defined** in `logisticsApi`. |
| `/super-admin/units` | [src/app/super-admin/units/page.jsx](src/app/super-admin/units/page.jsx) | Admin | **Broken** | `getUnits()` | Stub returns `[]`. No "units" concept in current backend. |
| `/super-admin/units/[id]` | [src/app/super-admin/units/[id]/page.jsx](src/app/super-admin/units/[id]/page.jsx) | Admin | **Broken** | `getUnitById(...)` | Method is **not defined** in `logisticsApi`. |
| `/super-admin/rides` | [src/app/super-admin/rides/page.jsx](src/app/super-admin/rides/page.jsx) | Admin | Stale | `getAdminRides({ status, disputesOnly })` | `/api/admin/rides` removed. |
| `/super-admin/payments` | [src/app/super-admin/payments/page.jsx](src/app/super-admin/payments/page.jsx) | Admin | Stale | `getAdminPayments()` | `/api/admin/payments` removed. |
| `/super-admin/outbox` | [src/app/super-admin/outbox/page.jsx](src/app/super-admin/outbox/page.jsx) | Admin | Stale | `retryOutbox(batch)` | `/api/admin/outbox/retry` removed. |
| `/super-admin/analytics` | [src/app/super-admin/analytics/page.jsx](src/app/super-admin/analytics/page.jsx) | Admin | **Stale (stub data)** | `getDrivers()`, `getOrganizationsWithDetails()` | |
| `/super-admin/settings` | [src/app/super-admin/settings/page.jsx](src/app/super-admin/settings/page.jsx) | Admin | **Stale (stub data)** | `getDrivers()`, `getOrganizationsWithDetails()` | |

---

## 4. Component Inventory

The frontend has **almost no shared low-level component layer**. Buttons, inputs, cards, modals are inlined per page with Tailwind classes. The full list of files under `src/components/`:

| File | Used by | Promotion to `packages/ui`? |
|---|---|---|
| [src/components/RouteGuard.jsx](src/components/RouteGuard.jsx) | All driver/customer/admin layouts; many top-level pages | **Yes — `packages/auth`**, not `packages/ui`. Pure auth/role gating; depends on `useAuth` only. |
| [src/components/ThemeProvider.jsx](src/components/ThemeProvider.jsx) | [src/app/layout.jsx](src/app/layout.jsx) | **Yes — `packages/theme`** (1-line `next-themes` wrapper). |
| [src/components/SplashScreen.jsx](src/components/SplashScreen.jsx) | [src/app/page.jsx](src/app/page.jsx) | Maybe — currently hardcodes Fleetra brand and gradient; needs token-ising before reuse. |
| [src/components/BackButton.jsx](src/components/BackButton.jsx) | Not currently imported anywhere (`Grep` finds zero usages outside the file itself) | **Unused** — defer until needed. Trivially promotable. |
| [src/components/ApiErrorMessage.jsx](src/components/ApiErrorMessage.jsx) | Not currently imported (zero usages) | **Unused** — but the pattern is good and worth keeping (renders `ProblemDetails`). Promote to `packages/api-client`. |
| [src/components/DriverMap.jsx](src/components/DriverMap.jsx) | [src/app/driver/page.jsx](src/app/driver/page.jsx), [src/app/driver/rides/[id]/page.jsx](src/app/driver/rides/[id]/page.jsx) | **Driver-app local** — not needed by load-app/drug-app in the same shape. Could later move to `packages/ui` once a generic Map primitive emerges. |
| [src/components/onboarding/OnboardingLayout.jsx](src/components/onboarding/OnboardingLayout.jsx) | All onboarding step pages | Driver-app local (and reused by load/drug-app onboarding once they exist). Promote to `packages/ui` after de-branding. |

> No design-system primitives (Button, Input, Card, Modal, Badge, Avatar, Tabs, Skeleton, Toast surface, FormField, Dialog) exist as shared components. Every page redefines them inline. This is the single biggest extraction risk for `packages/ui`.

---

## 5. API Client Layer

**Architecture**

- **One central fetch wrapper** — [src/lib/api.js](src/lib/api.js) (`api.get/post/put/delete`).
- **One per-feature facade** on top of it — [src/lib/logisticsApi.js](src/lib/logisticsApi.js) — flat object with one method per logical operation.
- **No generated client** (no OpenAPI tooling, no `@hey-api`, no Orval).

**Base URL**

- `process.env.NEXT_PUBLIC_API_BASE_URL`, fallback `http://fleet-api.runasp.net` — [src/lib/api.js:3-5](src/lib/api.js#L3-L5).
- Trailing `/api` is normalized off then re-appended, giving `${origin}/api`.

**Token attachment**

- On every request, the wrapper reads the access token from cookie `fleetra_access_token` (or the JSON-encoded `fleetra_session` cookie) and attaches it as `Authorization: Bearer ...` — [src/lib/api.js:85-97](src/lib/api.js#L85-L97).
- Tokens are stored in cookies by [src/context/AuthContext.jsx](src/context/AuthContext.jsx) on login (7-day access cookie, 14-day refresh cookie).
- SignalR uses the same access cookie via `accessTokenFactory` — [src/lib/realtime.js:29](src/lib/realtime.js#L29).

**401 / refresh flow**

- On a 401 response and `retry` is not yet exhausted, the wrapper calls `refreshAccessToken()` once (single in-flight promise dedup) and retries the original request — [src/lib/api.js:112-120](src/lib/api.js#L112-L120).
- The refresh call POSTs to `/api/account/refresh-token` — **this endpoint does not exist** in the current backend (HANDOVER §14 explicitly lists "Refresh token rotation and revocation" as not built). On a real 401, the user is silently logged out.

**Error handling**

- Non-ok responses are parsed and rethrown as `ApiProblemError` — see [src/lib/api.js:11-20](src/lib/api.js#L11-L20). Exposes `.problem`, `.status`, `.response`, plus a flattened validation summary.
- Rendered consistently by `ApiErrorMessage` (currently unused) and inconsistently by individual pages via `toast.error(error.message)`.

**Distinct backend endpoints the frontend currently calls** (consolidated from [src/lib/logisticsApi.js](src/lib/logisticsApi.js), grouped):

| Method | Frontend path | Caller |
|---|---|---|
| POST | `/api/account/login` | [src/lib/logisticsApi.js:29](src/lib/logisticsApi.js#L29) |
| POST | `/api/account/signup` | [src/lib/logisticsApi.js:30](src/lib/logisticsApi.js#L30) |
| POST | `/api/account/driver-signup` | [src/lib/logisticsApi.js:31](src/lib/logisticsApi.js#L31) |
| POST | `/api/account/refresh-token` | [src/lib/api.js:68](src/lib/api.js#L68), [src/lib/logisticsApi.js:32](src/lib/logisticsApi.js#L32) |
| POST | `/api/account/verify-email` | [src/lib/logisticsApi.js:33](src/lib/logisticsApi.js#L33) |
| POST | `/api/account/forgot-password` | [src/lib/logisticsApi.js:34](src/lib/logisticsApi.js#L34) |
| POST | `/api/account/reset-password` | [src/lib/logisticsApi.js:35](src/lib/logisticsApi.js#L35) |
| DELETE | `/api/account/me` | [src/lib/logisticsApi.js:36](src/lib/logisticsApi.js#L36) |
| GET | `/api/organizations/public` | [src/lib/logisticsApi.js:38](src/lib/logisticsApi.js#L38) |
| GET | `/api/organizations/{orgId}/units/public` | [src/lib/logisticsApi.js:39](src/lib/logisticsApi.js#L39) |
| POST | `/api/organizations` | [src/lib/logisticsApi.js:66](src/lib/logisticsApi.js#L66) |
| POST | `/api/organizations/{orgId}/units` | [src/lib/logisticsApi.js:67](src/lib/logisticsApi.js#L67) |
| GET | `/api/organizations/{orgId}/drivers` | [src/lib/logisticsApi.js:68](src/lib/logisticsApi.js#L68) |
| GET | `/api/organizations/{orgId}/rides` | [src/lib/logisticsApi.js:69](src/lib/logisticsApi.js#L69) |
| POST | `/api/units/{unitId}/join-request/{driverId}` | [src/lib/logisticsApi.js:70](src/lib/logisticsApi.js#L70) |
| POST | `/api/delivery-requests` | [src/lib/logisticsApi.js:41-42](src/lib/logisticsApi.js#L41) |
| GET | `/api/delivery-requests/{id}/responses` | [src/lib/logisticsApi.js:43](src/lib/logisticsApi.js#L43) |
| POST | `/api/delivery-requests/{id}/accept/{driverId}` | [src/lib/logisticsApi.js:44](src/lib/logisticsApi.js#L44) |
| POST | `/api/delivery-requests/{id}/cancel` | [src/lib/logisticsApi.js:45](src/lib/logisticsApi.js#L45) |
| POST | `/api/rides/{id}/pay` | [src/lib/logisticsApi.js:47](src/lib/logisticsApi.js#L47) |
| POST | `/api/rides/{id}/confirm-delivery` | [src/lib/logisticsApi.js:48](src/lib/logisticsApi.js#L48) |
| POST | `/api/rides/{id}/cancel` | [src/lib/logisticsApi.js:49](src/lib/logisticsApi.js#L49) |
| POST | `/api/rides/{id}/location` | [src/lib/logisticsApi.js:50](src/lib/logisticsApi.js#L50) |
| GET | `/api/rides/history` | [src/lib/logisticsApi.js:51](src/lib/logisticsApi.js#L51) |
| POST | `/api/reviews` | [src/lib/logisticsApi.js:53](src/lib/logisticsApi.js#L53) |
| GET | `/api/drivers/me` | [src/lib/logisticsApi.js:55](src/lib/logisticsApi.js#L55) |
| GET | `/api/drivers/rides/active` | [src/lib/logisticsApi.js:56](src/lib/logisticsApi.js#L56) |
| POST | `/api/drivers/offline` | [src/lib/logisticsApi.js:57](src/lib/logisticsApi.js#L57) |
| POST | `/api/drivers/location` | [src/lib/logisticsApi.js:58](src/lib/logisticsApi.js#L58) |
| GET | `/api/drivers/nearby-requests?radiusInMeters=...` | [src/lib/logisticsApi.js:59](src/lib/logisticsApi.js#L59) |
| POST | `/api/drivers/respond/{requestId}` | [src/lib/logisticsApi.js:60](src/lib/logisticsApi.js#L60) |
| GET | `/api/drivers/wallet` | [src/lib/logisticsApi.js:61](src/lib/logisticsApi.js#L61) |
| GET | `/api/drivers/earnings` | [src/lib/logisticsApi.js:62](src/lib/logisticsApi.js#L62) |
| POST | `/api/drivers/withdraw` | [src/lib/logisticsApi.js:63](src/lib/logisticsApi.js#L63) |
| PUT | `/api/drivers/{driverId}/subscription` | [src/lib/logisticsApi.js:64](src/lib/logisticsApi.js#L64) |
| GET | `/api/admin/drivers` | [src/lib/logisticsApi.js:72](src/lib/logisticsApi.js#L72) |
| GET | `/api/admin/rides` | [src/lib/logisticsApi.js:73](src/lib/logisticsApi.js#L73) |
| GET | `/api/admin/payments` | [src/lib/logisticsApi.js:74](src/lib/logisticsApi.js#L74) |
| POST | `/api/admin/rides/{id}/dispute-resolve` | [src/lib/logisticsApi.js:75](src/lib/logisticsApi.js#L75) |
| POST | `/api/admin/outbox/retry` | [src/lib/logisticsApi.js:76](src/lib/logisticsApi.js#L76) |

`logisticsApi` also exposes the following methods that **are not real HTTP calls** — they either return `[]` outright or are not defined at all but referenced from pages (broken at runtime):

- `getOrganizationsWithDetails()` → returns `[]` ([src/lib/logisticsApi.js:78](src/lib/logisticsApi.js#L78))
- `getUnits()` → returns `[]` ([src/lib/logisticsApi.js:81](src/lib/logisticsApi.js#L81))
- `getDrivers(filters)` → forwards to `getAdminDrivers(filters)` ([src/lib/logisticsApi.js:84](src/lib/logisticsApi.js#L84))
- `getDriverById(id)` → calls `getAdminDrivers()` and filters in-memory by `id` ([src/lib/logisticsApi.js:87](src/lib/logisticsApi.js#L87)) — admin-token-only
- `getOrganizationById`, `getUnitById`, `registerOrganization` → **not defined anywhere**, but called from `super-admin/organizations/[id]`, `super-admin/units/[id]`, `super-admin/organizations/new` — those pages will throw on mount.

---

## 6. Stale API Calls (CRITICAL)

Cross-reference of every endpoint in §5 against the current backend (see HANDOVER + grep of `Logistics-Saas/src/Api/FleetCore.Api/Controllers/`). Listed when the frontend call is **path-mismatched, method-mismatched, payload-mismatched, role-mismatched, or completely removed**.

| Frontend file | Frontend call | Current backend route (or REMOVED) | Mismatch type |
|---|---|---|---|
| [src/lib/logisticsApi.js:29](src/lib/logisticsApi.js#L29) | `POST /api/account/login` | REMOVED — replaced by per-actor endpoints: `POST /api/drivers/login`, `POST /api/admin/login`, `POST /api/load/customers/login`, `POST /api/load/org/login`, `POST /api/drug/pharmacies/login`, `POST /api/drug/auth/patient/login` | path / removed |
| [src/lib/logisticsApi.js:30](src/lib/logisticsApi.js#L30) | `POST /api/account/signup` | REMOVED — replaced by `POST /api/load/customers/register`, `POST /api/drug/auth/patient/register`, etc. | path / removed |
| [src/lib/logisticsApi.js:31](src/lib/logisticsApi.js#L31) | `POST /api/account/driver-signup` | `POST /api/drivers/register` | path |
| [src/lib/api.js:68](src/lib/api.js#L68), [logisticsApi.js:32](src/lib/logisticsApi.js#L32) | `POST /api/account/refresh-token` | REMOVED — refresh-token rotation is explicitly **not built** (HANDOVER §14) | removed entirely |
| [src/lib/logisticsApi.js:33](src/lib/logisticsApi.js#L33) | `POST /api/account/verify-email` | REMOVED — no backend equivalent grep'd | removed entirely |
| [src/lib/logisticsApi.js:34](src/lib/logisticsApi.js#L34) | `POST /api/account/forgot-password` | REMOVED — no backend equivalent | removed entirely |
| [src/lib/logisticsApi.js:35](src/lib/logisticsApi.js#L35) | `POST /api/account/reset-password` | REMOVED — no backend equivalent | removed entirely |
| [src/lib/logisticsApi.js:36](src/lib/logisticsApi.js#L36) | `DELETE /api/account/me` | REMOVED — closest is `POST /api/drug/patients/{patientId}/deactivate` (Patient only) | removed entirely |
| [src/lib/logisticsApi.js:38](src/lib/logisticsApi.js#L38) | `GET /api/organizations/public` | REMOVED — no public org listing in backend | removed entirely |
| [src/lib/logisticsApi.js:39](src/lib/logisticsApi.js#L39) | `GET /api/organizations/{orgId}/units/public` | REMOVED — backend has no "units" concept on the LoadModule (only OrganizationStaff). | removed entirely |
| [src/lib/logisticsApi.js:66](src/lib/logisticsApi.js#L66) | `POST /api/organizations` | `POST /api/load/admin/organizations` (admin role) | path / role |
| [src/lib/logisticsApi.js:67](src/lib/logisticsApi.js#L67) | `POST /api/organizations/{orgId}/units` | REMOVED — there is no Unit aggregate. The backend has `POST /api/load/admin/organizations/{orgId}/staff` for OrganizationStaff. | removed / shape |
| [src/lib/logisticsApi.js:68](src/lib/logisticsApi.js#L68) | `GET /api/organizations/{orgId}/drivers` | REMOVED | removed entirely |
| [src/lib/logisticsApi.js:69](src/lib/logisticsApi.js#L69) | `GET /api/organizations/{orgId}/rides` | REMOVED | removed entirely |
| [src/lib/logisticsApi.js:70](src/lib/logisticsApi.js#L70) | `POST /api/units/{unitId}/join-request/{driverId}` | REMOVED — no unit/join-request flow exists | removed entirely |
| [src/lib/logisticsApi.js:41-42](src/lib/logisticsApi.js#L41) | `POST /api/delivery-requests` | `POST /api/load/requests` (Customer role). Body shape evolved: `{ Pickup, Dropoff, PriceType, LoadCategory, Description, Weight, UnitMeasurement, EstimatedDistanceKm }` — see [LoadRequestsController.cs:33](../Logistics-Saas/src/Api/FleetCore.Api/Controllers/LoadModule/LoadRequestsController.cs#L33). | path + payload |
| [src/lib/logisticsApi.js:43](src/lib/logisticsApi.js#L43) | `GET /api/delivery-requests/{id}/responses` | REMOVED — request now flows through `DeliveryJob` assignments; no responses endpoint. | removed entirely |
| [src/lib/logisticsApi.js:44](src/lib/logisticsApi.js#L44) | `POST /api/delivery-requests/{id}/accept/{driverId}` | REMOVED — drivers respond per-assignment via `POST /api/jobs/{id}/respond`; customers do not pick a driver. | removed / model change |
| [src/lib/logisticsApi.js:45](src/lib/logisticsApi.js#L45) | `POST /api/delivery-requests/{id}/cancel` | `POST /api/load/requests/{id}/cancel` | path |
| [src/lib/logisticsApi.js:47](src/lib/logisticsApi.js#L47) | `POST /api/rides/{id}/pay` | REMOVED — no `/api/rides/*` controller. Driver-subscription pay is `POST /api/subscriptions/pay`; load-side payment endpoint not yet built (HANDOVER §14 implies escrow exists in DeliveryCore but is not exposed via this path). | removed entirely |
| [src/lib/logisticsApi.js:48](src/lib/logisticsApi.js#L48) | `POST /api/rides/{id}/confirm-delivery` | Replaced by `PUT /api/jobs/{id}/status` with body `{ NewStatus: DeliveryConfirmed, Reason? }` ([JobsController.cs:58](../Logistics-Saas/src/Api/FleetCore.Api/Controllers/DeliveryCore/JobsController.cs#L58)) | path + method + payload |
| [src/lib/logisticsApi.js:49](src/lib/logisticsApi.js#L49) | `POST /api/rides/{id}/cancel` | `POST /api/jobs/{id}/cancel` | path |
| [src/lib/logisticsApi.js:50](src/lib/logisticsApi.js#L50) | `POST /api/rides/{id}/location` | REMOVED — driver location is published either via `PUT /api/drivers/location` or the SignalR `DriverHub.UpdateLocation(lat,lng)` method (which also accepts an optional jobId). There is no per-ride location endpoint. | removed entirely / model change |
| [src/lib/logisticsApi.js:51](src/lib/logisticsApi.js#L51) | `GET /api/rides/history` | REMOVED — no history endpoint for either drivers or customers in current controllers. | removed entirely |
| [src/lib/logisticsApi.js:53](src/lib/logisticsApi.js#L53) | `POST /api/reviews` | REMOVED | removed entirely |
| [src/lib/logisticsApi.js:55](src/lib/logisticsApi.js#L55) | `GET /api/drivers/me` (used for home summary) | Endpoint exists but returns the **DriverDto**, not a home summary. Home summary is `GET /api/drivers/home`. Driver-home page expects `walletBalance`, `totalJobsCompleted`, `averageRating`, `subscriptionEndsAtUtc`, `lastLocation`, `isOnline`, `subscriptionActive` — that is the `GetDriverHomeSummary.Result` shape, served at `/home`, not `/me`. | path |
| [src/lib/logisticsApi.js:56](src/lib/logisticsApi.js#L56) | `GET /api/drivers/rides/active` | `GET /api/jobs/active` | path |
| [src/lib/logisticsApi.js:57](src/lib/logisticsApi.js#L57) | `POST /api/drivers/offline` | `PUT /api/drivers/offline` | method |
| [src/lib/logisticsApi.js:58](src/lib/logisticsApi.js#L58) | `POST /api/drivers/location` | `PUT /api/drivers/location`. Body shape mismatch: backend accepts `{ Latitude, Longitude, JobId? }` ([DriversController.cs:65](../Logistics-Saas/src/Api/FleetCore.Api/Controllers/DeliveryCore/DriversController.cs#L65)); frontend sends `{ latitude, longitude, address, landmark, lga, state }` (extra fields silently dropped, `jobId` never sent). | method + payload |
| [src/lib/logisticsApi.js:59](src/lib/logisticsApi.js#L59) | `GET /api/drivers/nearby-requests` | `GET /api/drivers/nearby-jobs` (returns `IReadOnlyList<DeliveryJobDto>`, not the `deliveryRequestId`/`proposedPrice`/`pickupAddress` shape the frontend reads). | path + payload |
| [src/lib/logisticsApi.js:60](src/lib/logisticsApi.js#L60) | `POST /api/drivers/respond/{requestId}` with `{ price, currency }` | `POST /api/jobs/{id}/respond` with `{ AssignmentId, Accepted, RejectionReason }` ([JobsController.cs:49](../Logistics-Saas/src/Api/FleetCore.Api/Controllers/DeliveryCore/JobsController.cs#L49)). The counter-offer / negotiation model the frontend implements has no direct backend equivalent on the driver side — the closest is `POST /api/load/requests/{id}/negotiate` (Customer role only). | path + payload + role + model change |
| [src/lib/logisticsApi.js:61](src/lib/logisticsApi.js#L61) | `GET /api/drivers/wallet` | `GET /api/wallet` | path |
| [src/lib/logisticsApi.js:62](src/lib/logisticsApi.js#L62) | `GET /api/drivers/earnings` | `GET /api/wallet/earnings` | path |
| [src/lib/logisticsApi.js:63](src/lib/logisticsApi.js#L63) | `POST /api/drivers/withdraw` | `POST /api/wallet/withdraw`. Body mismatch: backend takes `{ Amount }` only ([WalletController.cs:34](../Logistics-Saas/src/Api/FleetCore.Api/Controllers/DeliveryCore/WalletController.cs#L34)); frontend sends `{ amount, bankAccountName, bankAccountNumber, bankCode, currency }`. Bank details are now expected to live on a separate payout-account record (see DrugModule's `payout-account` for the pattern; DeliveryCore equivalent is not currently exposed). | path + payload |
| [src/lib/logisticsApi.js:64](src/lib/logisticsApi.js#L64) | `PUT /api/drivers/{driverId}/subscription` | REMOVED — no subscription extension endpoint. Subscription controller exposes only `/plans`, `/pay`, `/verify`. | removed entirely |
| [src/lib/logisticsApi.js:73](src/lib/logisticsApi.js#L73) | `GET /api/admin/rides` | REMOVED | removed entirely |
| [src/lib/logisticsApi.js:74](src/lib/logisticsApi.js#L74) | `GET /api/admin/payments` | REMOVED | removed entirely |
| [src/lib/logisticsApi.js:75](src/lib/logisticsApi.js#L75) | `POST /api/admin/rides/{id}/dispute-resolve` | REMOVED | removed entirely |
| [src/lib/logisticsApi.js:76](src/lib/logisticsApi.js#L76) | `POST /api/admin/outbox/retry` | REMOVED — outbox is internal infrastructure (`shared.outbox_messages`); no admin retry endpoint exposed. | removed entirely |

**The only frontend endpoints that match the current backend without modification:**
- `GET /api/admin/drivers` ([logisticsApi.js:72](src/lib/logisticsApi.js#L72)) — admin role.
- `GET /api/jobs/{id}`, `GET /api/jobs/active`, `POST /api/jobs/{id}/respond`, `PUT /api/jobs/{id}/status`, `POST /api/jobs/{id}/cancel` — *these are what the frontend should be calling, but isn't*.

> Net: **outside of the admin drivers list, basically every authenticated frontend call is broken against the current backend.** The frontend was built against a previous monolith API surface (`/api/account/*`, `/api/rides/*`, `/api/delivery-requests/*`) that has since been decomposed into per-actor controllers under module prefixes. This is consistent with HANDOVER §14 listing all client apps as "in progress".

---

## 7. Auth & Token Handling

| Concern | Implementation |
|---|---|
| Login POST target | `POST ${API_BASE_URL}/account/login` — [src/lib/logisticsApi.js:29](src/lib/logisticsApi.js#L29). **Stale** (no such endpoint in current backend; see §6). |
| Token storage | Cookies via `js-cookie`. Three cookies, all client-set, all non-HttpOnly (set from JS), all path-default: `fleetra_session` (JSON: full session, 7d), `fleetra_access_token` (raw access, 7d), `fleetra_refresh_token` (raw refresh, 14d) — [src/lib/api.js:7-9](src/lib/api.js#L7-L9), [src/context/AuthContext.jsx:42-46](src/context/AuthContext.jsx#L42-L46). |
| Role read from token | `logisticsApi.decodeAccessToken` — base64-decodes the JWT payload client-side, normalizes `role` / `roles` / Microsoft claim URI into a string array — [src/lib/logisticsApi.js:8-26](src/lib/logisticsApi.js#L8-L26), [src/lib/logisticsApi.js:94-115](src/lib/logisticsApi.js#L94-L115). The decoded session is what `useAuth().user` returns. |
| Roles recognised by frontend | `Driver`, `Customer`, `Admin`, `SuperAdmin`, `AssociationAdmin`, `UnitAdmin`, `OrgAdmin` — [src/lib/auth.js:1-12](src/lib/auth.js#L1-L12). **Backend-only roles `OrganizationStaff`, `Patient`, `PharmacyStaff` are not recognised by the frontend at all.** `SuperAdmin`/`AssociationAdmin`/`UnitAdmin`/`OrgAdmin` are not roles the backend issues (HANDOVER §7 lists only `Driver`, `Customer`, `OrganizationStaff`, `Patient`, `PharmacyStaff`, `Admin`, `Partner`). |
| Route guard | [src/components/RouteGuard.jsx](src/components/RouteGuard.jsx) — supports `requireAuth`, `allowedRoles`, `redirectAuthenticatedToDashboard`. Used in: top-level `/login`, `/signup*`, `/app`, the `driver/layout.jsx` (with `allowedRoles={["Driver"]}`), the `super-admin/layout.jsx` (with `allowedRoles={ORG_ADMIN_ROLES}`), and individual customer pages. |
| Refresh-token flow | [src/lib/api.js:63-83](src/lib/api.js#L63-L83): on 401, single in-flight POST to `/api/account/refresh-token` with the stored refresh token; on success the new token pair is written back to cookies and the original request is retried with `retry: false`. **The `/api/account/refresh-token` endpoint does not exist in the current backend, so any 401 silently logs the user out** (cookies cleared at [src/lib/api.js:117-119](src/lib/api.js#L117-L119)). |

---

## 8. SignalR / Real-Time

**Wired up?** Yes — `@microsoft/signalr` is present and used.

**Hubs the frontend tries to connect to** ([src/lib/realtime.js:5-8](src/lib/realtime.js#L5-L8)):

- `/hubs/broadcast`
- `/hubs/ride`

**Hubs the backend exposes** ([Program.cs:191-194](../Logistics-Saas/src/Api/FleetCore.Api/Program.cs#L191-L194)):

- `/hubs/driver`
- `/hubs/customer`
- `/hubs/pharmacy`
- `/hubs/patient`

**→ Path mismatch on every hub. The frontend cannot connect to any backend hub today.**

**Events the frontend listens for** ([realtime.js:10-23](src/lib/realtime.js#L10-L23)):

| Event | Backend status |
|---|---|
| `DeliveryRequestCreated` | Not pushed by any current hub. |
| `DriverResponseReceived` | Not pushed. |
| `DeliveryRequestCancelled` | Not pushed (closest backend event is `JobCancelled` on DriverHub). |
| `RideAccepted` | Not pushed. |
| `RideCancelled` | Not pushed. |
| `DriverLocationUpdated` | Not pushed. |
| `DeliveryConfirmed` | Not pushed (LoadModule eventing not exposed via SignalR). |
| `PaymentUpdated` | Not pushed. |
| `WalletCredited` | **Matches** — DriverHub does push `WalletCredited` (HANDOVER §10). |

**Group invocations the frontend issues** ([realtime.js:38-43](src/lib/realtime.js#L38-L43)): `JoinDeliveryRequest`, `LeaveDeliveryRequest`, `JoinOrganization`, `JoinRide`, `LeaveRide`. **None of these methods exist on any backend hub** — the backend hubs add the connection to a per-actor group automatically in `OnConnectedAsync` (see [DriverHub.cs:14-19](../Logistics-Saas/src/Api/FleetCore.Api/Hubs/DriverHub.cs#L14-L19)) — there is no client-controlled group-join API.

**Connection lifecycle** ([useBroadcastHub.js:19-41](src/lib/hooks/useBroadcastHub.js#L19-L41)): connection built on mount when `enabled` is true, started in `start()`, stopped on unmount. Auto-reconnect via `withAutomaticReconnect()`. Errors swallowed silently. Token attached via `accessTokenFactory` reading the `fleetra_access_token` cookie — this matches how the backend expects WebSocket auth (`?access_token=...`).

**Where used:** only the driver home page ([src/app/driver/page.jsx](src/app/driver/page.jsx)) and driver requests page ([src/app/driver/requests/page.jsx](src/app/driver/requests/page.jsx)). No customer or admin SignalR usage.

---

## 9. Theme & Branding

**Tokens in code:**
- Color palette → [tailwind.config.js:11-32](tailwind.config.js#L11-L32). The `primary` palette is the **green** Fleetra family (`#22c55e` at 500, `#006e2f` at 700). A `status` palette for driver states (available/busy/offline/enroute) is also defined.
- Typography → Inter (sans + display) — [tailwind.config.js:33-36](tailwind.config.js#L33-L36).
- Border radius / spacing → minor extensions in [tailwind.config.js:37-44](tailwind.config.js#L37-L44).
- CSS variables (`--background`, `--foreground`) for light/dark are declared in [src/app/globals.css:5-13](src/app/globals.css#L5-L13).
- **Legacy green-utility overrides** at [src/app/globals.css:69-144](src/app/globals.css#L69-L144) — these `!important` Tailwind class rewrites force `text-green-*` / `bg-green-*` / `border-green-*` to the Fleetra green palette, suggesting earlier UI was written in default Tailwind colors and then re-themed via CSS rather than at the config layer.

**Light vs dark mode:**
- `darkMode: "class"` — [tailwind.config.js:8](tailwind.config.js#L8).
- `next-themes` provider with `attribute="class" defaultTheme="system" enableSystem` — [src/app/layout.jsx:23](src/app/layout.jsx#L23).
- Theme-aware classes (`dark:bg-...`, `dark:text-...`) appear primarily on the customer dashboard, super-admin layout, and driver profile screens. Auth pages (`/login`, `/signup`) are hard-black with no light variant. The driver area (`driver/layout.jsx`, `driver/page.jsx`, `driver/requests/page.jsx`, `driver/wallet/page.jsx`) uses cream/orange (`bg-[#fff7f1]`, `#ff6b1a`) and **does not implement a dark variant.** The onboarding flow is hard-light (`bg-[#f9f9ff]`).

**Brand check (`LoadLink` with orange primary, light + dark):**
- **Mixed.** The brand is **inconsistent across the app**:
  - "LoadLink" / orange `#ff6b1a` is used on: `/login`, `/signup`, `/signup/customer`, `/signup/driver`, all `driver/*` pages — see [login/page.jsx:42](src/app/login/page.jsx#L42), [signup/page.jsx:48](src/app/signup/page.jsx#L48), [driver/layout.jsx:36](src/app/driver/layout.jsx#L36).
  - "Fleetra" / green `#006e2f` is used on: `/` splash ([SplashScreen.jsx:25](src/components/SplashScreen.jsx#L25)), all `onboarding/*` pages ([OnboardingLayout.jsx:26](src/components/onboarding/OnboardingLayout.jsx#L26)), root metadata title (`"Fleetra | Modern Logistics Marketplace"` — [layout.jsx:4](src/app/layout.jsx#L4)), customer area, driver profile screens (which use `primary-*` Tailwind classes resolving to green). The `package.json` `name` is `fleetra`. Tailwind `primary` palette is green.
  - The `globals.css` legacy-green overrides further entrench Fleetra green as the project-default.
- **Light + dark variants:** light is universal; dark is supported only in the customer area and parts of admin/driver profile (those use `dark:` Tailwind variants). The driver core flows (login, home, requests, wallet) and the auth/onboarding pages do **not** have dark variants — they're fixed-palette by design.

> Net: **the app is not consistently "LoadLink with orange primary, light + dark"**. It is a partial re-skin: driver-facing screens were re-branded to LoadLink/orange in a fixed dark/cream palette, but the rest of the app (splash, onboarding, customer, admin, design tokens) still says Fleetra and uses green. Migration to a single brand needs to be a deliberate first step.

---

## 10. Driver-App Extraction Map

### 10a. Screens that belong to driver-app

From §3:

- `/login` → driver-app login (already styled for LoadLink/orange)
- `/signup`, `/signup/driver` → driver-app signup (the customer branch becomes load-app)
- `/forgot-password`, `/reset-password`, `/verify-email` → driver-app (also load-app/drug-app once duplicated)
- `/onboarding/driver/step-1..3` (and the generic `/onboarding/step-1..3` they re-export)
- `/app` → bootstrap/dashboard router
- `/driver` → driver home
- `/driver/requests` → live requests + counter-offer modal
- `/driver/rides/[id]` → active ride tracking
- `/driver/wallet` → wallet, earnings, withdraw
- `/driver/profile`, `/driver/profile/edit`, `/driver/profile/verification-documents`
- `/driver/tasks/confirm`, `/driver/tasks/completed` (currently unused; flag for keep/discard during migration)

Customer + admin screens stay in load-app (they have **no equivalent in driver-app** and should not be carried into the driver bundle).

### 10b. Components driver-app depends on

- [src/components/RouteGuard.jsx](src/components/RouteGuard.jsx)
- [src/components/ThemeProvider.jsx](src/components/ThemeProvider.jsx)
- [src/components/SplashScreen.jsx](src/components/SplashScreen.jsx) (currently Fleetra-branded — re-brand or extract a token-driven version)
- [src/components/DriverMap.jsx](src/components/DriverMap.jsx) — **driver-app only for now**
- [src/components/onboarding/OnboardingLayout.jsx](src/components/onboarding/OnboardingLayout.jsx)
- [src/components/ApiErrorMessage.jsx](src/components/ApiErrorMessage.jsx) (currently unused but the right primitive)
- [src/components/BackButton.jsx](src/components/BackButton.jsx) (currently unused)
- [src/lib/api.js](src/lib/api.js), [src/lib/logisticsApi.js](src/lib/logisticsApi.js), [src/lib/auth.js](src/lib/auth.js), [src/lib/onboarding.js](src/lib/onboarding.js), [src/lib/realtime.js](src/lib/realtime.js), [src/lib/hooks/*](src/lib/hooks)
- [src/context/AuthContext.jsx](src/context/AuthContext.jsx)

### 10c. Components that should be lifted to `packages/ui`

| Promote to `packages/ui` | Source | Reason |
|---|---|---|
| `OnboardingLayout` | [src/components/onboarding/OnboardingLayout.jsx](src/components/onboarding/OnboardingLayout.jsx) | All three apps will need a step-N onboarding shell. Currently hard-coded to Fleetra; needs token-isation. |
| `SplashScreen` | [src/components/SplashScreen.jsx](src/components/SplashScreen.jsx) | All three apps will splash. Currently hard-coded to Fleetra/green; needs to accept brand props. |
| `BackButton` | [src/components/BackButton.jsx](src/components/BackButton.jsx) | Trivial primitive, useful everywhere. |
| New design-system primitives **(do not exist yet)** | — | `Button`, `Input`, `Select`, `Card`, `Modal/Sheet`, `FormField`, `Badge`, `Avatar`, `Tabs`, `Skeleton`, `Pill`, the toast theme. Pages currently inline these — they must be extracted before three apps can stay visually consistent. |
| `DriverMap` | [src/components/DriverMap.jsx](src/components/DriverMap.jsx) | Defer — load-app and drug-app may use a different map shape. Keep in driver-app/local until a generic Map primitive emerges. |

### 10d. Auth / api-client / theme code that should move to shared packages

| Shared package | Move | Reason |
|---|---|---|
| `packages/auth` | [src/context/AuthContext.jsx](src/context/AuthContext.jsx), [src/components/RouteGuard.jsx](src/components/RouteGuard.jsx), [src/lib/auth.js](src/lib/auth.js), [src/lib/onboarding.js](src/lib/onboarding.js) | All three apps need the same JWT decode + role-based guard. The role list will need to expand for `OrganizationStaff`/`Patient`/`PharmacyStaff` to support load-app/drug-app. |
| `packages/api-client` | [src/lib/api.js](src/lib/api.js), [src/lib/logisticsApi.js](src/lib/logisticsApi.js) (after rewrite — see §6), [src/components/ApiErrorMessage.jsx](src/components/ApiErrorMessage.jsx) | The fetch wrapper is good and reusable. The endpoint facade must be **rewritten against the new module-prefixed routes** before extraction. Refresh-token flow needs to be removed (or stubbed) until backend supports it. |
| `packages/api-client` (realtime sub-module, or `packages/realtime`) | [src/lib/realtime.js](src/lib/realtime.js), [src/lib/hooks/useBroadcastHub.js](src/lib/hooks/useBroadcastHub.js) | Hub paths/events must be rewritten — the current ones are all stale. Driver-app uses `/hubs/driver`; load-app uses `/hubs/customer`; drug-app uses `/hubs/patient` and `/hubs/pharmacy`. |
| `packages/theme` | [src/components/ThemeProvider.jsx](src/components/ThemeProvider.jsx), [tailwind.config.js](tailwind.config.js), the relevant parts of [src/app/globals.css](src/app/globals.css) | Single source of truth for color palette + dark-mode wiring. Brand-colour split (LoadLink-orange vs Fleetra-green) must be resolved here first. |

### 10e. Currently entangled with customer code (will need careful separation)

- **`logisticsApi` is one flat object** — driver and customer methods sit side by side. Extracting driver-only methods means either splitting the facade or duplicating it.
- **`getDriverById` reads from `/api/admin/drivers`** ([logisticsApi.js:87-92](src/lib/logisticsApi.js#L87-L92)) — used by driver profile pages, but it is implicitly admin-scoped. Driver-app cannot keep this implementation; it needs `GET /api/drivers/me` (the real driver-self endpoint) instead.
- **`/login` page** is shared — its `login()` posts to `/api/account/login` and routes to whichever dashboard the JWT role indicates. Driver-app needs its own driver-only login (`POST /api/drivers/login`); load-app needs `POST /api/load/customers/login`.
- **`AuthContext.signup` posts to `/api/account/signup`** (customer flow) but is exported alongside `driverSignup` — driver-app should drop the customer signup path entirely.
- **`useBroadcastHub`** is mounted on driver pages but listens for `DeliveryRequestCreated`/`Cancelled` (a customer-side concept). The new driver-app should listen on `DriverHub` for `JobOffered`/`JobAssigned`/`JobCancelled`/`WalletCredited`/`SubscriptionExpired` instead.
- **Brand split** (§9) is the biggest visual entanglement. `SplashScreen`, `OnboardingLayout`, `globals.css`, the package name, and the root metadata all assume Fleetra; driver-area pages assume LoadLink. Pick one.
- **`routeMap.js`** ([src/lib/routeMap.js](src/lib/routeMap.js)) statically lists all customer + driver + admin routes in one file. It is not consumed at runtime (zero non-export references in `src/`); safe to drop on extraction.

---

## 11. Gaps for Driver-App

What the driver-app needs (from the brief) vs. what currently exists:

| Capability | Exists today? | Where / Notes |
|---|---|---|
| Driver login | **Partial** — UI exists at [src/app/login/page.jsx](src/app/login/page.jsx) but posts to stale `/api/account/login`. Needs rewire to `POST /api/drivers/login`. |
| Driver registration (with optional Unit/Organization code) | **Partial** — UI exists at [src/app/signup/driver/page.jsx](src/app/signup/driver/page.jsx) and supports a fleet/individual toggle with org+unit dropdown. Calls **stale** `/api/account/driver-signup` and **stale** `/api/organizations/public` + `/api/organizations/{orgId}/units/public`. The current backend `POST /api/drivers/register` accepts `UnitId?` ([DriversController.cs:23](../Logistics-Saas/src/Api/FleetCore.Api/Controllers/DeliveryCore/DriversController.cs#L23)) — but the public org/unit listing endpoints needed to populate the dropdowns **do not exist**. Either the dropdowns must be removed or the customer must paste a unit code directly. |
| Online/Offline toggle (home) | **Partial** — UI at [src/app/driver/page.jsx](src/app/driver/page.jsx) toggles via `POST /api/drivers/offline` (should be PUT) and `POST /api/drivers/location` (should be PUT, body shape differs). Home summary fetches `/api/drivers/me` instead of `/api/drivers/home`. All three calls need rewiring. |
| Job inbox / live job request notifications | **Partial** — UI at [src/app/driver/requests/page.jsx](src/app/driver/requests/page.jsx) but it polls `/api/drivers/nearby-requests` (should be `/api/drivers/nearby-jobs`) and listens on `/hubs/broadcast` for `DeliveryRequestCreated` — neither the hub nor the event exists. Needs to listen on `/hubs/driver` for `JobOffered`. |
| Live negotiation / counter-offer keypad | **UI exists, model missing** — [src/app/driver/requests/page.jsx](src/app/driver/requests/page.jsx) has a fully-built counter-offer keypad and POSTs `{ price, currency }` to `/api/drivers/respond/{id}`. The backend driver-respond endpoint (`POST /api/jobs/{id}/respond`) only accepts `{ AssignmentId, Accepted, RejectionReason }` — there is **no driver counter-offer model**. Customer-side has `POST /api/load/requests/{id}/negotiate`. **Open question for stakeholders: is driver-side negotiation a future backend feature, or has the model been simplified to plain accept/reject?** |
| Active job tracking screen | **Partial** — [src/app/driver/rides/[id]/page.jsx](src/app/driver/rides/[id]/page.jsx) exists. Uses 4 stale endpoints (active ride, location, confirm-delivery, cancel) — all need rewiring (§6). |
| Wallet (balance, earnings, withdrawal) | **Partial** — [src/app/driver/wallet/page.jsx](src/app/driver/wallet/page.jsx) exists. Three endpoints all stale: GET wallet (should be `/api/wallet`), GET earnings (should be `/api/wallet/earnings`), POST withdraw (should be `/api/wallet/withdraw`, body should be `{ Amount }` only). Bank-detail capture in the modal goes nowhere — there is no exposed payout-account endpoint for drivers. |
| Subscription plans (driver premium status) | **Missing.** No subscription UI in `src/app/driver/`. Backend has `GET /api/subscriptions/plans`, `POST /api/subscriptions/pay`, `POST /api/subscriptions/verify`. The driver home page reads `summary.subscriptionActive` / `subscriptionEndsAtUtc` for a status pill but provides no purchase / renew flow. |
| Profile | **Partial** — pages exist ([driver/profile/page.jsx](src/app/driver/profile/page.jsx), `/edit`, `/verification-documents`) but: read uses `getDriverById` which calls **admin-only** `/api/admin/drivers` — fails for a Driver-role JWT. Edit submit handler is a no-op. Verification-documents upload is mock. |

**Missing screens (no UI in repo at all):**
- **Subscription plans / purchase / renew** — none of `/api/subscriptions/plans`, `/pay`, `/verify` is consumed anywhere in the frontend.
- **Driver notifications inbox** — no dedicated page; SignalR events update local state only on the page that's currently mounted.
- **Driver settings (notifications toggle, language, theme)** — only a static placeholder card in `/driver/profile`.
- **Help / Support page for drivers** — `/customer/support` exists; no driver equivalent.
- **Document upload (license / vehicle)** — UI shell exists at `/driver/profile/verification-documents` but no submit path.

---

## 12. Risks & Open Questions

**Architectural / behavioural ambiguities — please clarify:**

1. **Brand identity (§9).** Is the target driver-app "LoadLink" with orange primary, or "Fleetra" with green primary? The current frontend is half-and-half. The task brief implies the former; the codebase still calls itself Fleetra at the root, in `package.json`, in the splash, in the onboarding, and in the Tailwind palette. Need a definitive answer before lifting any of `SplashScreen`, `OnboardingLayout`, or `theme` into `packages/*`.

2. **Driver counter-offer / negotiation model (§11).** The frontend has a fully-built keypad UI for drivers to send counter-offers with a price. The current backend has no driver-side counter-offer endpoint — only `POST /api/jobs/{id}/respond` (Accept/Reject) and a customer-only `POST /api/load/requests/{id}/negotiate`. **Was driver counter-offer dropped, deferred, or moved into a future model?** This affects whether the keypad screen is kept (and rewired against a future endpoint) or removed.

3. **Public org/unit listing for fleet driver signup (§11).** The driver signup form populates an organization dropdown and a unit dropdown from `/api/organizations/public` and `/api/organizations/{orgId}/units/public`. Neither endpoint exists. **Is the intended flow to (a) restore those public endpoints, (b) require the driver to paste a unit code as text, or (c) drop the fleet-driver path entirely from driver-app and move it to a separate org-staff onboarding?**

4. **"Units" concept (§6, §11).** Frontend assumes Organizations have Units. Backend Load module has `Organization` + `OrganizationStaff` only — no Unit aggregate. `super-admin/units` and `super-admin/units/[id]` are dead pages. **Is "Unit" a deprecated concept, or one not yet built? If deprecated, the driver `UnitId` parameter on `POST /api/drivers/register` ([DriversController.cs:23](../Logistics-Saas/src/Api/FleetCore.Api/Controllers/DeliveryCore/DriversController.cs#L23)) becomes vestigial and likely needs removal.**

5. **Refresh-token flow (§5, §7).** The frontend implements a refresh flow against `/api/account/refresh-token`, which doesn't exist. HANDOVER §14 lists "Refresh token rotation and revocation" as not built. **Should the refresh code be removed (so a 401 just drops the user back to login) or kept as a placeholder for future backend support?**

6. **Hub topology (§8).** Frontend connects to `/hubs/broadcast` and `/hubs/ride` (don't exist) and invokes `JoinDeliveryRequest`/`JoinRide` (also don't exist). Backend hubs auto-add to a per-actor group on connect. **Confirm that the migration target is: driver-app subscribes to `/hubs/driver` only, listening for `JobOffered`/`JobAssigned`/`JobCancelled`/`WalletCredited`/`SubscriptionExpired`, with no client-side group joining.**

7. **`getDriverById` admin-bleed (§5, §10e).** The frontend's `getDriverById` is implemented by calling the admin-only `/api/admin/drivers` and filtering in-memory. It is invoked from driver-area pages (`/driver/profile`, `/driver/profile/edit`, `/driver/profile/verification-documents`) where the JWT is a Driver token, not Admin. **Has this ever worked, or is the driver profile area silently broken in production today?** The fix is to use `GET /api/drivers/me`, but I want to confirm the assumption that it should *only* show the logged-in driver's own profile.

8. **Roles the frontend doesn't recognise (§7).** `auth.js` does not recognise `OrganizationStaff`, `Patient`, or `PharmacyStaff`. It does recognise `SuperAdmin`, `AssociationAdmin`, `UnitAdmin`, `OrgAdmin` — none of which the backend issues. **Confirm the canonical role list (HANDOVER §7) is `Driver | Customer | OrganizationStaff | Patient | PharmacyStaff | Admin | Partner`, so the migration can stop carrying the unsupported roles forward.**

9. **`process.env.NEXT_PUBLIC_API_BASE_URL` default (§1).** The default in code is `http://fleet-api.runasp.net` — plaintext HTTP, third-party hostname. **Is this an actual deployed API, a placeholder, or test infrastructure? It's the only thing the frontend will hit without env config.**

10. **Two `addresses/saved` pages (§3).** `/customer/addresses/saved` and `/customer/addresses/saved-v2` both exist. **Which is canonical?** (Outside driver-app scope, but flag for load-app extraction.)

11. **`/driver/tasks/*` pages (§3).** `/driver/tasks/confirm` and `/driver/tasks/completed` exist but are not linked from the driver bottom-nav or sidebar. **Are these in-progress new screens, or abandoned variants of `/driver/rides/[id]`?**

12. **No tests (§1).** There is no test runner, no test directory, no CI script for tests. Migration to a Turborepo monorepo is a good moment to introduce a baseline (Vitest + Testing Library at minimum). **Confirm whether the migration scope includes setting up a test harness, or if tests stay deferred.**
