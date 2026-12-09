# NomadAtlas — Travel Planning and Booking Platform (Full-Stack: Milestone 1 & Milestone 2)

German International University (GIU) — Faculty of Informatics and Computer Science  
**Course:** Software Project I (Winter 2026)  
**Stack:** NestJS + MongoDB Atlas (Backend & Swagger API) · Next.js 14 App Router + TypeScript + Tailwind CSS (Frontend)

## Team Members, GitHub Handles & Full-Stack Module Ownership

| # | Student Name | GitHub Handle | Milestone 1 (Backend) & Milestone 2 (Frontend) Branches | Assigned Modules & Requirement IDs |
|---|---|---|---|---|
| 1 | **Mohamed Ahmed Abdelmohymen** (Team Lead) | `Abdel-mohymen` | `feature/ACC-01-auth-and-core-setup` · `feature/FE-ACC-01-auth-profile-layout` | Core Setup, Auth (`httpOnly` cookies + 401 refresh + `middleware.ts`), User Profile, Notifications, Layout, ISR Landing Page (`ACC-01`..`ACC-12`, `ACC-19`, `GEN-01`, `GEN-08`, `BON-02`) |
| 2 | **Takiee-Allah** | `tankemj` | `feature/ACC-13-admin-moderation-audit` · `feature/FE-ACC-13-admin-dashboard` | Admin Dashboard (Dynamic SSR + RBAC), Moderators, Providers, Content Moderation, Audit Logs, Revenue Analytics (`ACC-07a`, `ACC-13`..`ACC-17`, `GEN-07`, `GEN-09`, `GEN-10`, `BON-01`) |
| 3 | **Abdulrahman Walid** | `abdullrahmanwalidshawky` | `feature/FLT-01-airlines-and-flights` · `feature/FE-FLT-01-flights-ui-and-moderator` | Airlines, Flights, Cabin Inventory, Baggage & Cancellation Policies, Flight Search & Airline Moderator Dashboard (`FLT-01`..`FLT-17`, `FLT-29`, `FLT-30`, `GEN-06`) |
| 4 | **Abdallah Ahmed** | `abdallaahmadd` | `feature/FLT-22-flight-bookings-and-holds` · `feature/FE-FLT-22-flight-booking-and-trips` | Flight Bookings (One-way & Round-trip), 10-Min Atomic Seat Holds, My Trips Hub, Seat Selection, Change Flight, E-Ticket PDF (`FLT-19`..`FLT-29`, `GEN-11`) |
| 5 | **Adam Mohamed (Adham)** | `adammohamed16001342` | `feature/HTL-01-hotels-bookings-reviews` · `feature/FE-HTL-01-hotels-ui-and-moderator` | Hotels, Multi-Room Booking & Atomic Locks, Availability/Blocked Dates, Guest Reviews & Replies, Hotel Moderator Panel (`HTL-01`..`HTL-26`) |
| 6 | **Hamza Feras** | `hamzaferas4` | `feature/PAY-01-payments-and-refunds` · `feature/FE-PAY-01-checkout-and-refunds` | Checkout Countdown, Policy Acceptance (`PAY-02`), Stripe Test-Mode PaymentIntents, Signed Webhooks & Dev Test Confirm, Refunds (`PAY-01`..`PAY-04`) |
| 7 | **Omar Ashraf** | `omarashraf4488` | `feature/ITN-01-itineraries-and-blog` · `feature/FE-ITN-01-itineraries-and-blog` | Itinerary Planner, Day Reordering, Activity Photos, Intercity Transport Costs, FXRatesAPI Multi-Currency Budgets, Public Cloning & Travel Journal Blog (`ITN-01`..`ITN-28`, `BLG-01`..`BLG-13`) |

---

## Setup & Running the Full-Stack Application

### 1. Prerequisites
- **Node.js** v18+ and **npm**
- **MongoDB Atlas** shared cluster connection URI

### 2. Backend Setup (`http://localhost:4000`)
Copy `backend/.env.example` into `backend/.env` and set your shared `MONGODB_URI`:

```bash
cd backend
cp .env.example .env
npm install
npm test
npm run start:dev
```

- **Swagger API Docs:** `http://localhost:4000/api/docs`
- **Seeded Admin Account:** `admin@giu-travel.com` / `Admin1234`
- **Test-Mode Payments:** Leave `STRIPE_SECRET_KEY=` empty in `backend/.env` for local simulated mode (enables one-click **Pay (Test Mode)** via `POST /api/payments/:id/confirm-test`), or generate signed webhook headers locally with `npm run webhook:sign <paymentIntentId>`.

### 3. Frontend Setup (`http://localhost:3000`)
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

- **Frontend URL:** `http://localhost:3000`
- **Production Build Check:** `npm run build && npm start`

### 4. End-to-End Smoke Test (Optional)
With both backend (`:4000`) and frontend (`:3000`) running:
```bash
node smoke_test.js
```

---

## Frontend Rendering Strategy & Security Summary (Milestone 2 — Section 9)

- **Cookie-Only Auth (`ACC-19`):** All browser requests use `credentials: 'include'` with `httpOnly` `access_token` / `refresh_token` cookies and automatic `401` token refresh (`POST /api/auth/refresh`). Zero tokens are stored in `localStorage` or `sessionStorage`.
- **Route Protection:** Protected routes are guarded both in `frontend/src/middleware.ts` and in Server Components via `GET /api/auth/me` with `redirect('/login')` and `403 Access Denied` role checks.
- **Rendering Decisions** (full table in [frontend/README.md](https://www.google.com/search?q=./frontend/README.md)):
  - **ISR (`revalidate = 60` + `generateMetadata`):** `/`, `/blog/[id]`, `/authors/[id]`, `/itineraries/public/[id]` (with Client Components for likes, comments, and cloning).
  - **Dynamic SSR (`force-dynamic`):** `/flights`, `/flights/[id]`, `/flights/[id]/book`, `/hotels`, `/hotels/[id]`, `/bookings`, `/checkout/[type]/[id]`, `/refunds/[id]`, `/itineraries`, `/itineraries/[id]`, `/itineraries/public`, `/blog`, `/blog/editor`, `/admin`, `/moderator/airline`, `/moderator/hotel`.
