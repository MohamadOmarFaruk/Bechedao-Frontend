# Bechedaw — Community Buy & Sell Marketplace

Bechedaw.com is a community marketplace for pre-owned goods built for Bangladesh. Buyers browse
admin-approved listings, pay securely through Stripe Checkout in **BDT**, track orders from confirmed
to delivered, wishlist items and review purchases. Approved sellers manage their shop, listings and
sales, and administrators moderate sellers, listings, categories, users, orders and refunds.

- **Live app:** replace with your deployed Vercel URL
- **Frontend repository:** https://github.com/MohamadOmarFaruk/Bechedao-Frontend
- **Backend repository:** https://github.com/MohamadOmarFaruk/Bechedao-Backend
- **Backend API:** configured through `NEXT_PUBLIC_APP_API_URL`

> This Next.js app is the **UI and auth layer only**. Better Auth runs here (at `/api/auth/*`), and
> every marketplace business API lives in the Express backend. The Express API verifies the JWTs
> issued here through JWKS — it never imports Better Auth.

## Features

### Marketplace (public)

- Distinctive Bechedaw identity: Fraunces + Figtree typography, forest / marigold / mist palette,
  light and dark themes (`bechedaw-theme`), responsive layouts and accessible focus states.
- Home page with hero search, popular categories, featured listings, trust badges and calls to action.
- Browse listings with search, category, condition, location, min/max price, sorting and pagination
  (filters are reflected in the URL).
- Category index and category detail pages.
- Listing detail page with image gallery, seller card, reviews and "Buy now" checkout.
- **Bechedaw Assistant** chat widget powered by Gemini through the Express API. It retrieves real
  approved listings, admits when it does not know, and degrades gracefully when the server has no
  Gemini key.
- Static pages: About, Contact, Become a seller, Privacy Policy, Terms of Service and Unauthorized.

### Accounts (Better Auth in this app)

- Email + password and optional Google sign-in; public signup can only create `user` (buyer) or
  `seller` accounts — never `admin`.
- Signing up as a seller creates a pending seller profile; the seller then completes shop details
  and an NID/supporting document in the application form.
- Seller role lifecycle: `role` (`admin` | `user` | `seller`) plus `sellerStatus`
  (`pending` | `approved` | `rejected`). Pending and rejected sellers cannot use seller APIs.
- Banned accounts are blocked by the Express API on every request.
- Role-aware navigation and guards: `/dashboard` redirects to the correct role dashboard.

### Buyer dashboard (`/dashboard/user`)

- Overview with spending chart, orders by status and recent orders.
- Orders list and detail view with pay / cancel / confirm delivery, payment details, PDF receipt
  download and review form (delivered orders only).
- Wishlist management, reviews written, profile editor (name, phone, address, photo) and the
  Become a seller application flow.

### Seller dashboard (`/dashboard/seller`)

- Overview with revenue, live listings, orders to ship, views, revenue chart, listings-by-status
  donut, most-viewed listings and recent sales.
- Listing manager: create/edit (up to 5 images, condition, category, location, price), delete,
  resubmit after rejection. New and edited listings are re-reviewed by an admin.
- Sales and purchases lists with order detail views: ship confirmed orders, download receipts.
- Shop & profile settings (business name and description).

### Admin dashboard (`/dashboard/admin`)

- Overview with users, net revenue (gross / refunded), orders, listings, pending work queues and
  charts (revenue trend, orders per month, orders by status, listings by status).
- Seller applications: review details and documents, approve or reject with a reason.
- Listings moderation: approve, reject with reason, feature/unfeature, view, delete.
- Categories: create, edit, activate/deactivate, delete when empty.
- Orders: filter, search, open detail, cancel unpaid orders, download receipts.
- Transactions: every Stripe checkout attempt in BDT; refunds are issued through Stripe and only
  recorded once Stripe confirms the refund succeeded.
- Reviews and users: delete reviews, search/filter users, promote buyers to sellers, ban/unban.

### Payments (Stripe Checkout, BDT, no webhooks)

- Checkout Sessions are created by the Express API with server-side prices in BDT
  (`amount × 100` poisha), stored with the order and verified directly against Stripe on return.
- `/payment/success` verifies the returned session server-side and shows the confirmed order.
- `/payment/cancel` explains that no payment was taken.

## Tech stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Better Auth (with `jwt` plugin) ·
MongoDB driver · Framer Motion · Lucide icons · React Hot Toast · custom SVG charts.

## Routes

| Route | Access | Description |
|---|---|---|
| `/` | public | Bechedaw home page |
| `/browse-listings` | public | Search, filters, sorting, pagination |
| `/categories`, `/categories/[id]` | public | Category index and category listings |
| `/listings/[id]` | public | Listing detail, checkout entry, wishlist, reviews |
| `/about`, `/contact`, `/become-seller`, `/privacy`, `/terms` | public | Static content |
| `/login`, `/register` | public | Better Auth sign-in / sign-up (demo quick-fill on login) |
| `/unauthorized` | public | Friendly signed-out / permission message |
| `/payment/success`, `/payment/cancel` | public | Stripe Checkout return pages |
| `/dashboard` | signed in | Redirects to the role dashboard |
| `/dashboard/user`, `/orders`, `/orders/[id]`, `/wishlist`, `/reviews`, `/profile`, `/become-seller` | signed in | Buyer dashboard |
| `/dashboard/seller`, `/listings`, `/listings/create`, `/listings/[id]/edit`, `/sales`, `/sales/[id]`, `/purchases`, `/purchases/[id]`, `/profile` | approved seller | Seller dashboard |
| `/dashboard/admin`, `/users`, `/sellers`, `/listings`, `/categories`, `/orders`, `/orders/[id]`, `/transactions`, `/reviews` | admin | Admin dashboard |

## Local setup

### Prerequisites

- Node.js 20+
- MongoDB database (Atlas or local) — the same database is shared with the backend
- Express backend running (see the backend repository); Stripe test key for payments; a valid
  ImgBB key for uploads; a Gemini API key for the AI assistant (optional)

### 1. Install

```bash
git clone https://github.com/MohamadOmarFaruk/Bechedao-Frontend.git
cd Bechedao-Frontend
npm install
```

### 2. Environment

Copy `.env.example` to `.env` (or `.env.local`) and fill in real values. Never commit secrets.

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_APP_URL` | yes | Public origin of this app (e.g. `http://localhost:3000`) |
| `NEXT_PUBLIC_APP_API_URL` | yes | Express API base URL (e.g. `http://localhost:5000`) |
| `FRONTEND_URL` | recommended | Extra trusted origin(s), comma separated |
| `BETTER_AUTH_URL` | yes | Base URL used by Better Auth (same as the app origin) |
| `BETTER_AUTH_SECRET` | yes | Secret used by Better Auth to sign sessions/JWTs |
| `MONGODB_URI` | yes | MongoDB connection string |
| `MONGODB_DATABASE` | no | Database name (defaults to `bechedaw`) |
| `AUTH_JWT_ISSUER`, `AUTH_JWT_AUDIENCE` | no | JWT iss/aud; defaults `bechedaw` / `bechedaw-api` and must match the backend |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | no | Google OAuth (redirect URI uses this app's origin) |

### 3. Seed demo data (optional)

With **both** apps running, from the backend repository:

```bash
npm run seed
```

This wipes app collections (keeping Better Auth `jwks`) and creates the demo accounts, categories,
listings, orders, payments, reviews and notifications. Sessions are cleared, so sign in again.

### 4. Run

```bash
npm run dev
```

Open `http://localhost:3000`. Start the backend on `http://localhost:5000` first.

### 5. Checks

```bash
npm run lint
npm run build
```

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@bechedaw.com` | `Admin@123` |
| Seller | `seller@bechedaw.com` | `Seller@123` |
| Buyer | `buyer@bechedaw.com` | `Buyer@123` |

Extra seeded accounts: `seller2@` and `seller3@` (approved sellers, `Seller@123`), `pending@` and
`mim@` (seller accounts with pending applications, `Seller@123`), `rejected@` (rejected seller who
can re-apply, `Seller@123`), `buyer2@` and `applicant@` (buyers, `Buyer@123`).

Stripe test card: `4242 4242 4242 4242`, any future expiry, any CVC (BDT amount is charged in test
mode).

## Deployment (Vercel)

1. Import this repository in Vercel.
2. Set every required variable above: `NEXT_PUBLIC_APP_API_URL` = deployed Express API URL,
   `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL` = the deployed frontend origin, plus MongoDB,
   `BETTER_AUTH_SECRET` and (optionally) Google OAuth variables.
3. In the backend deployment set `FRONTEND_URL` / `CLIENT_URL` to this origin, `AUTH_JWKS_URL` to
   `https://your-frontend.vercel.app/api/auth/jwks` (or leave it to derive from `FRONTEND_URL`), and
   matching `AUTH_ISSUER` / `AUTH_AUDIENCE`.
4. Add `https://your-frontend.vercel.app/api/auth/callback/google` as an authorized redirect URI in
   Google Cloud Console for Google sign-in.

## Access control notes

- Better Auth sessions are cookie-based in this app; the frontend requests a short-lived JWT from
  `/api/auth/token` (valid 1 hour) and sends it as `Authorization: Bearer …` to the Express API.
- Dashboard layouts redirect signed-out visitors to `/login?next=…`, non-admins away from
  `/dashboard/admin` and non-sellers away from `/dashboard/seller`; the Express API enforces the
  same rules on every route.
- No marketplace business API routes exist in Next.js — only `/api/auth/[...all]`.

## Author

**Mohammad Omar Faruk**

- GitHub: [MohamadOmarFaruk](https://github.com/MohamadOmarFaruk)
