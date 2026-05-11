# Driver-Home Addendum to AUDIT.md

Re-audit of the driver home flow in `Logistics-Sass-Frontend/`, focused
narrowly on what feeds the new `fleetcore-frontend/apps/driver-app`'s
`/driver` page (Prompt 5).

> **Note on "what's new":** the prompt mentioned the user had pushed new
> commits to this repo. `git log --oneline -20` shows the most recent
> commit is `67fae75 dashboard` (2026-05-05) which only modifies
> **customer**-area files. The most recent commit touching the driver
> home is `05ef64b fix`, which was already covered by the original
> [AUDIT.md](AUDIT.md). Working tree is clean. So this addendum re-states
> the home flow in addendum format for direct consumption by Prompt 5;
> there is **no design drift** since the original audit.

---

## 1. Files in scope

| File | What it owns |
|---|---|
| [src/app/driver/layout.jsx](src/app/driver/layout.jsx) | Driver-area layout: top header bar, slide-in drawer menu, **bottom nav** (4 tabs), `RouteGuard` wrapping. |
| [src/app/driver/page.jsx](src/app/driver/page.jsx) | Home route — online/offline toggle, premium-status banner, live driver map, wallet snapshot, completed-jobs / rating stats. |
| [src/components/DriverMap.jsx](src/components/DriverMap.jsx) | Leaflet map used by the home (and by `/driver/rides/[id]`). |
| [src/lib/hooks/useDriverLocation.js](src/lib/hooks/useDriverLocation.js) | `navigator.geolocation.watchPosition` hook; publishes via `logisticsApi.updateDriverLocation` every 30s when enabled. |
| [src/lib/hooks/useBroadcastHub.js](src/lib/hooks/useBroadcastHub.js) | SignalR hook for `/hubs/broadcast` (a hub the **current backend does not expose** — see §4). |
| [src/lib/realtime.js](src/lib/realtime.js) | SignalR connection builder + hub paths. |
| [src/lib/logisticsApi.js](src/lib/logisticsApi.js) | API facade (`getDriverHomeSummary`, `updateDriverLocation`, `goOffline`). |

No new design assets under `public/` or `designs/` (`public/` contains
only the standard Next.js placeholders + a `hero.jpg` used by the
splash/landing).

---

## 2. Updated home-screen design

Mobile-first, ~380px portrait baseline. White surfaces, orange brand
accents (`#ff6b1a`), green for online indicator.

### Layout, top → bottom

| Section | Source line | Visual |
|---|---|---|
| **Sticky header** ([layout.jsx:27-50](src/app/driver/layout.jsx#L27-L50)) | white background, blurred backdrop, h-14 | hamburger (left) → "LoadLink" wordmark (center) → avatar (right) |
| **Online/Offline pill** ([page.jsx:116-140](src/app/driver/page.jsx#L116-L140)) | full-width, rounded-full container, two halves | left half = "Online" (green-700 when active), right half = "Offline" (black when active) |
| Helper text ([page.jsx:141-145](src/app/driver/page.jsx#L141-L145)) | small muted body | "You are currently receiving live load requests · N new" / "Tap Online to publish your location…" |
| **Premium-status banner** ([page.jsx:147-159](src/app/driver/page.jsx#L147-L159)) | conditional: only if `summary.subscriptionActive` | orange-tinted card, Award icon, "Premium Status" / "Active until \<date\>" |
| **Live map** ([page.jsx:161-171](src/app/driver/page.jsx#L161-L171)) | conditional: only if lat/lng known | rounded-2xl bordered card with Leaflet driver map, pulse animation when online |
| **Wallet snapshot** ([page.jsx:173-187](src/app/driver/page.jsx#L173-L187)) | always | "AVAILABLE BALANCE" label, large currency-formatted number, big orange CTA button "Withdraw Funds" → `/driver/wallet` |
| **Stats row** ([page.jsx:189-208](src/app/driver/page.jsx#L189-L208)) | always | two stacked cards: completed-loads count (green check icon), driver rating to 1 dp (orange star icon) |
| **Bottom nav** ([layout.jsx:98-123](src/app/driver/layout.jsx#L98-L123)) | fixed bottom, 4 tabs | Home / Requests / Wallet / Profile |

### Brand & status colour notes

- Brand orange `#ff6b1a` for primary CTAs, premium banner accent, and the
  active stat icon.
- Green `green-700` for "online" toggle active state, `green-100/green-700`
  for the completed-loads icon. **The new fleetcore-frontend theme has no
  status palette yet** — see §7.
- Surfaces are mostly `white` over a `#fff7f1` body (set by the layout's
  `bg-[#fff7f1]` on the outer wrapper).

---

## 3. Updated flows

### On mount

1. `useEffect → refresh()` calls `logisticsApi.getDriverHomeSummary()` to
   populate the home card stack ([page.jsx:32-45](src/app/driver/page.jsx#L32-L45)).
2. `useDriverLocation({ enabled: isOnline })` only watches geolocation
   while online ([page.jsx:48](src/app/driver/page.jsx#L48)). Does NOT
   request permission preemptively.
3. `useBroadcastHub({ enabled: isOnline, … })` opens a SignalR connection
   to `/hubs/broadcast` and listens for `DeliveryRequestCreated` /
   `DeliveryRequestCancelled` to drive the "N new" counter
   ([page.jsx:50-56](src/app/driver/page.jsx#L50-L56)).

### Tap "Online" ([page.jsx:58-86](src/app/driver/page.jsx#L58-L86))

1. Bail with toast if `navigator.geolocation` isn't available.
2. Call `navigator.geolocation.getCurrentPosition` with
   `enableHighAccuracy: true, timeout: 12000`.
3. POST the position to `/api/drivers/location` (stale; backend has
   `PUT /api/drivers/location`).
4. Toast success, `refresh()`.

### Tap "Offline" ([page.jsx:88-99](src/app/driver/page.jsx#L88-L99))

1. POST to `/api/drivers/offline` (stale; backend has `PUT /api/drivers/offline`).
2. Toast success, `refresh()`.

### Tap "Withdraw Funds" CTA

Routes to `/driver/wallet` ([page.jsx:181-186](src/app/driver/page.jsx#L181-L186)).

### Tap a bottom-nav tab

Top-level `<Link>` navigation, no API call ([layout.jsx:98-123](src/app/driver/layout.jsx#L98-L123)).

### Tap header avatar

Routes to `/driver/profile` ([layout.jsx:37-49](src/app/driver/layout.jsx#L37-L49)).

### Drawer "Sign out"

`logout()` from `AuthContext` then `router.push('/login')`
([layout.jsx:82-91](src/app/driver/layout.jsx#L82-L91)).

### What does NOT happen on mount

- No notification-permission prompt.
- No location-permission prompt unless the user explicitly taps "Online".
- No fetch of jobs / requests.

---

## 4. API calls the home page makes vs. current backend

| Frontend call | File / line | Current backend status | Mismatch |
|---|---|---|---|
| `logisticsApi.getDriverHomeSummary()` → `GET /api/drivers/me` | [logisticsApi.js:55](src/lib/logisticsApi.js#L55) | Endpoint exists (`GET /api/drivers/me`) but returns full `DriverDto`, not a summary. Backend's actual home summary is **`GET /api/drivers/home`** returning `GetDriverHomeSummary.Result`. | Path: should be `/home`, not `/me`. |
| `logisticsApi.updateDriverLocation(...)` → `POST /api/drivers/location` | [logisticsApi.js:58](src/lib/logisticsApi.js#L58) | Backend is `PUT /api/drivers/location` with body `{ Latitude, Longitude, JobId? }`. Frontend sends extra fields (address, landmark, lga, state) that the backend silently drops. | Method (POST→PUT), payload shape. |
| `logisticsApi.goOffline()` → `POST /api/drivers/offline` | [logisticsApi.js:57](src/lib/logisticsApi.js#L57) | Backend is `PUT /api/drivers/offline`. | Method (POST→PUT). |
| `apiClient.fetcher.post('/account/refresh-token', ...)` (on 401) | [api.js:68](src/lib/api.js#L68) | REMOVED — no refresh-token endpoint exists. | Removed. |
| **No call** for "go online" with no location | n/a | Backend has no `/online` endpoint either; the only path is `PUT /api/drivers/location` (which sets online=true as a side-effect). | Missing — see Prompt 5 §B. |

The home page also calls **`logisticsApi.getDriverWallet()`** on the
wallet page (not on home), but the home **walletBalance display** reads
`summary.walletBalance` from the home-summary response — i.e., the
reference frontend assumed the home summary includes the wallet balance
inline. The current backend's `GetDriverHomeSummary.Result` does **not**
include it. See §7.

---

## 5. SignalR events the home page subscribes to

| Hub path the frontend opens | Events listened for | Current backend status |
|---|---|---|
| `/hubs/broadcast` ([realtime.js:6](src/lib/realtime.js#L6)) | `DeliveryRequestCreated`, `DriverResponseReceived`, `DeliveryRequestCancelled` | Hub does **not exist**. Backend exposes `/hubs/driver`, `/hubs/customer`, `/hubs/pharmacy`, `/hubs/patient`. |

The reference home does NOT subscribe to `WalletCredited`. That event is
listed as a backend-side push on `DriverHub` (HANDOVER §10) and is the
primary driver of the wallet-snapshot refresh in the new driver-app
(Prompt 5 spec).

---

## 6. Bottom nav structure

[layout.jsx:11-16](src/app/driver/layout.jsx#L11-L16) declares the nav as:

| Tab | Icon (lucide-react) | Route | Active match |
|---|---|---|---|
| Home | `Home` | `/driver` | `pathname === "/driver"` |
| Requests | `Compass` | `/driver/requests` | `pathname.startsWith("/driver/requests") \|\| pathname.startsWith("/driver/rides")` |
| Wallet | `Wallet` | `/driver/wallet` | `pathname.startsWith("/driver/wallet")` |
| Profile | `User` | `/driver/profile` | `pathname.startsWith("/driver/profile")` |

The active tab gets a pill background (`bg-orange-100`) around the icon
and an orange (`text-[#ff6b1a]`) label; inactive tabs are `text-neutral-400`.
The whole nav is fixed at the bottom of the viewport (`fixed bottom-0`,
`border-t`, white background).

---

## 7. Multi-source awareness

The current home page is **delivery-core-only**. It does not surface
LoadModule freight requests, DrugModule pharmacy deliveries, or any
job-source filter. The "incoming requests" counter
([page.jsx:30, 50-56](src/app/driver/page.jsx#L50-L56)) is incremented
by every `DeliveryRequestCreated` broadcast event — which (in the old
backend that's-no-longer-current) was a LoadModule-only event.

**For the new driver-app:** the home page should leave room for the unified
"work inbox" without implementing it now. Concretely:
- Don't bake `loadCustomer` / `pharmacy` / `delivery-core` strings into the
  home page itself.
- The "Requests" bottom-nav tab is the natural home for the inbox —
  treat it as the eventual aggregator, but the home page itself doesn't
  need to know.

---

## 8. Concrete inputs to Prompt 5's build step

- **Endpoint to call:** `GET /api/drivers/home` (NOT `/me`).
- **Toggle endpoints:** `PUT /api/drivers/offline` exists. `/online`
  needs adding (see Prompt 5's "Backend changes" — the cleaner UX
  requires a no-location toggle).
- **Wallet balance:** must be added to `GetDriverHomeSummary.Result`
  to keep home as a single round-trip.
- **Hub:** subscribe to `/hubs/driver` (NOT `/hubs/broadcast`), listen
  for `WalletCredited`, refetch home summary on receipt.
- **Status colours:** add a `status.online` / `status.offline` /
  `status.warning` set to `@fleetcore/theme` — the brand palette
  doesn't currently have green for "online".
- **Bottom-nav tabs:** Home / Requests / Wallet / Profile (matching the
  reference). Placeholder pages for Requests / Wallet / Profile / and
  a Subscription page that the "Premium" CTA points to.
- **Design intent to carry forward:** brand orange primary, green
  online indicator, "Withdraw Funds" CTA on the wallet card, two stats
  cards (loads, rating), "No ratings yet" if the driver has no jobs
  completed yet (the reference shows `0.0`, which we'll replace).
