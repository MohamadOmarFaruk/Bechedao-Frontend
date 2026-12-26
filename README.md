# Bechedaw — Community Buy & Sell Marketplace (Frontend)

Bechedaw.com is a role-based community marketplace for pre-owned goods built for Bangladesh. This
repository is the **Next.js frontend**: the public marketplace, the buyer / seller / admin
dashboards and the Better Auth layer (MongoDB adapter) that signs users in. All marketplace data,
business rules and payment verification live in the Express API in the backend repository.

- **Live app:** add the deployed URL here after deployment
- **Frontend repository:** https://github.com/MohamadOmarFaruk/Bechedao-Frontend
- **Backend repository:** https://github.com/MohamadOmarFaruk/Bechedao-Backend

## Features

### Marketplace (public)

- Home page with hero search, popular categories, featured listings, trust highlights, testimonials
  and calls to action.
- Browse listings with search, category, condition, location, price range, sorting and pagination
  (filters are reflected in the URL).
- Category index and category pages.
- Listing detail page with image gallery, seller info, reviews, "Buy now" and "Add to cart".
- **Bechedaw Assistant** chat widget powered by Gemini through the backend API; it recommends real,
  admin-approved listings and answers buying/selling questions.
- About, Contact, Become a seller, Privacy Policy, Terms of Service, 404 and Unauthorized pages.
- Responsive layout, light and dark theme, loading skeletons, and toast notifications.

### Buyer dashboard (`/dashboard/user`)

- Overview with total orders, amount spent, wishlist count, recent orders and a cart summary.
- Cart: reserved items with **Pay now** (Stripe Checkout in BDT) and **Remove**.
- Orders list and detail with order timeline, payment status, cancel unpaid orders, confirm
  delivery, PDF receipt download and reviews for delivered orders.
- Wishlist, reviews, profile management and the Become a seller application.

### Seller dashboard (`/dashboard/seller`)

- Overview with total listings, orders received, sales revenue, pending shipments and recent orders.
- Listing manager: create, edit and delete listings with up to five images; new and edited listings
  are reviewed by an admin before going live.
- Sales and purchases with order detail, shipping actions and receipts.
- Shop profile settings. Seller tools unlock after admin approval.

### Admin dashboard (`/dashboard/admin`)

- Overview with users, listings, orders, revenue, pending work queues and charts.
- Seller application review (approve or reject), listing moderation (approve, reject, feature,
  remove), category management, order management, transactions and refunds, review moderation and
  user management (ban/unban, promote to seller).

### Accounts and access

- Email/password sign-in and optional Google sign-in through Better Auth, with sessions that
  persist across page reloads and secure sign-out.
- Registration as a **Buyer** or a **Seller**; seller accounts stay pending until an admin approves
  them.
- Role-based navigation and route protection for buyer, seller and admin dashboards.

## Tech stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Better Auth · MongoDB driver ·
Lucide icons · React Hot Toast · custom SVG charts.

## Getting started

### Prerequisites

- Node.js 20+
- A MongoDB database (shared with the backend)
- The backend API running (see the backend repository)
- Stripe, ImgBB and Gemini keys configured on the backend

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
| `NEXT_PUBLIC_APP_URL` | yes | Public URL of this app (e.g. `http://localhost:3000`) |
| `NEXT_PUBLIC_APP_API_URL` | yes | Base URL of the Express API (e.g. `http://localhost:5000`) |
| `FRONTEND_URL` | recommended | Trusted origin(s) of this app, comma separated |
| `BETTER_AUTH_URL` | yes | Base URL used by Better Auth (same as the app URL) |
| `BETTER_AUTH_SECRET` | yes | Secret used by Better Auth to sign sessions and tokens |
| `MONGODB_URI` | yes | MongoDB connection string |
| `MONGODB_DATABASE` | no | Database name (defaults to `bechedaw`) |
| `AUTH_JWT_ISSUER`, `AUTH_JWT_AUDIENCE` | no | Must match the backend configuration |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | no | Google sign-in (optional) |

### 3. Run

```bash
npm run dev
```

Open `http://localhost:3000`. Start the backend API first (default `http://localhost:5000`).

### 4. Demo data (optional)

With both apps running, run `npm run seed` from the backend repository to create demo categories,
listings and accounts for local testing. See the backend README for details.

### 5. Checks

```bash
npm run lint
npm run build
```

## Deployment (Vercel)

1. Import this repository in Vercel.
2. Add the environment variables above; point `NEXT_PUBLIC_APP_API_URL` at the deployed backend URL
   and set `NEXT_PUBLIC_APP_URL`, `BETTER_AUTH_URL` and `FRONTEND_URL` to the deployed frontend URL.
3. Deploy the backend and set this app's URL as the allowed frontend origin there.
4. For Google sign-in, add the deployed callback URL to the Google OAuth client.

## Security notes

- No API keys, secrets or account credentials are stored in this repository. Configuration comes
  from environment variables; only `.env.example` (names only) is tracked.
- All business logic, role checks and payment verification run on the backend API. The frontend
  only calls those endpoints.

## Test credentials

To keep the deployed marketplace secure, account passwords are not published in this repository.
Test credentials for the admin, seller and buyer roles are provided in the project submission form.

## Author

**Mohammad Omar Faruk**

- GitHub: [MohamadOmarFaruk](https://github.com/MohamadOmarFaruk)
