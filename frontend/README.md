# NomadAtlas — GIU Travel Planning & Booking Frontend (Next.js 14 App Router)

## 1. Quick Start

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

- **Frontend URL:** `http://localhost:3000`
- **Backend API URL:** `http://localhost:4000` (configured via `NEXT_PUBLIC_API_URL` and `INTERNAL_API_URL` in `.env.local`)
- **Production Build Check:** `npm run build && npm start`

## 2. Authentication, Security & Route Protection (`ACC-19`)

- **Cookie-only JWT auth:** All browser requests use `credentials: 'include'` with `httpOnly` `access_token` (30m sliding) and `refresh_token` cookies. Zero tokens are stored in `localStorage` or `sessionStorage`.
- **Automatic `401` Refresh (`src/lib/api.ts`):** When a session expires, `apiFetch` automatically calls `POST /api/auth/refresh` once (deduplicated across parallel requests) and retries the original call before redirecting to `/login`.
- **Two-Layer Route Protection:**
  1. Edge middleware (`src/middleware.ts`) redirects unauthenticated requests on protected routes (`/admin`, `/moderator/*`, `/bookings`, `/checkout/*`, `/itineraries`, `/profile`, `/notifications`, `/change-password`, `/blog/editor`) to `/login?next=...`.
  2. Server Components verify `GET /api/auth/me` via forwarded cookies (`serverFetchAuth`) and enforce role checks (`admin`, `airline_moderator`, `hotel_moderator`) with `redirect()` or a `403 Access Denied` view — complementing backend JWT/RBAC guards.

## 3. Rendering Strategy Decisions (Milestone 2 — Section 9)

| Route | Strategy | Reason / Justification |
|---|---|---|
| `/` | **ISR (`revalidate = 60`)** | Public marketing landing page with featured journals and public itineraries; fast cached HTML with periodic refresh and SEO metadata. |
| `/blog/[id]` | **ISR (`revalidate = 60`) + Client** | Public travel stories require strong SEO (`generateMetadata`) and fast TTFB, while likes & comments (`PostInteractions.tsx`) hydrate as Client Components for live mutations. |
| `/authors/[id]` | **ISR (`revalidate = 60`)** | Public author profile and published stories; cacheable and indexable with dynamic OpenGraph/SEO metadata. |
| `/itineraries/public/[id]` | **ISR (`revalidate = 60`) + Client** | Public shareable itineraries benefit from cached HTML & SEO, while the one-click clone action (`CloneItineraryButton.tsx`) runs client-side. |
| `/flights`, `/flights/[id]` | **Dynamic SSR (`force-dynamic`)** | Real-time seat counts, cabin pricing, and filter query parameters must never serve stale cached inventory. |
| `/hotels`, `/hotels/[id]` | **Dynamic SSR (`force-dynamic`)** | Live room availability for specific check-in/check-out date windows depends on atomic room locks. |
| `/flights/[id]/book`, `/bookings`, `/checkout/[type]/[id]` | **Dynamic SSR (`force-dynamic`) + Client** | User-specific authenticated booking state, 10-minute atomic hold countdowns, policy acceptance, and test-mode Stripe checkout. |
| `/itineraries`, `/itineraries/[id]` | **Dynamic SSR (`force-dynamic`) + Client** | Private user itineraries, day reordering, activity photo uploads, and live FXRatesAPI currency conversion. |
| `/blog`, `/blog/editor` | **Dynamic SSR (`force-dynamic`) + Client** | Searchable journal feed (query-dependent) and authenticated draft/story editor with image uploads. |
| `/admin`, `/moderator/airline`, `/moderator/hotel` | **Dynamic SSR (`force-dynamic`) + Client** | Role-protected operational dashboards requiring fresh account, provider, flight/hotel, report, and audit log data on every load. |

## 4. Test-Mode Payments & Running Automated Tests

- **Local Test Payment Shortcut:** In development (`NODE_ENV !== 'production'`), `POST /api/payments/:id/confirm-test` confirms the authenticated owner's pending payment atomically. If a real Stripe test key (`sk_test_...`) is configured in `backend/.env`, set `ALLOW_TEST_PAYMENT_CONFIRM=true` to enable the button (or verify via `cd backend && npm run webhook:sign <paymentIntentId>`).
- **Backend Automated Tests (Jest):**
  ```bash
  cd backend
  npm test
  ```
