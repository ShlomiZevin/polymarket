# מרקטס — Polymarket-style Prediction Market (Hebrew, RTL)

A full Polymarket-style prediction market clone: React + Node.js, Hebrew/RTL,
admin-configurable, LMSR pricing, virtual wallet.

Users buy "סיכויים" (chances/shares) on outcomes of real-world questions.
Each share pays ₪1 if the outcome occurs, ₪0 otherwise. Admin creates and
resolves markets; everything else is automated.

---

## Quick start (local)

```bash
git clone <your-repo-url>
cd polymarket-clone

# 1. Install everything (root + server + client)
npm run install:all

# 2. Seed admin user, demo user, and 6 sample Hebrew markets
npm run seed

# 3. Start both server (port 4000) and Vite dev server (port 5173) together
npm run dev
```

Open **http://localhost:5173**

### Demo credentials

| User | Password | Role | Balance |
|------|----------|------|---------|
| `admin` | `admin123` | Admin | ₪10,000 |
| `demo` | `user1234` | Regular | ₪1,000 |

---

## Tech stack

- **Frontend:** React 18, React Router 6, Vite, vanilla CSS with theme tokens
- **Backend:** Node.js, Express 4, JWT (jsonwebtoken), bcryptjs
- **Storage:** JSON file (`server/data.json`) — swap for Postgres later (see Architecture)
- **Pricing:** LMSR (Logarithmic Market Scoring Rule) — same family Polymarket uses

---

## Architecture

Layered modular monolith. Each domain lives in its own module with
`routes → service → repository` layers. The repository layer is the only code
that touches storage — swap it for `pg`/Prisma later and routes/services don't
need to change.

```
server/
├── config/env.js                    # all config via env vars
├── core/
│   ├── db.js                        # storage abstraction (JSON now)
│   └── errors.js                    # AppError + Hebrew messages
├── modules/
│   ├── auth/                        # JWT register/login/me + middleware
│   ├── users/                       # user repo + service
│   ├── settings/                    # admin-editable site settings
│   ├── markets/                     # markets CRUD + LMSR amm.service
│   ├── trades/                      # buy/sell with atomic write-lock
│   ├── portfolio/                   # positions + P&L
│   └── admin/                       # admin-only endpoints
├── seed.js
└── index.js                         # composition root

client/src/
├── lib/                             # api.js (fetch wrapper) + format.js
├── context/                         # Auth, Settings, Theme
├── services/                        # one file per backend domain
├── components/                      # Layout, MarketCard, TradePanel, ...
└── pages/                           # Markets, MarketDetail, Portfolio, ...
    └── admin/                       # AdminMarkets, AdminUsers, AdminSettings
```

### Why this structure cleanly survives a Postgres + Cloud Run move

- Repository files are the **only** code that touches storage. Rewrite them
  against `pg`/Prisma — routes/services don't change.
- `db.withWriteLock(fn)` is the in-process stand-in for `BEGIN…COMMIT`.
  In Postgres it becomes `SELECT … FOR UPDATE` inside the same repo functions.
- Cloud Run wants stateless containers — JWT auth (no session store) and
  config-via-env are already there.
- Build `client/dist` and serve via Firebase Hosting; route `/api/*` to
  Cloud Run.

---

## Trading mechanics

**LMSR (Logarithmic Market Scoring Rule)** in
[`server/modules/markets/amm.service.js`](server/modules/markets/amm.service.js).
The liquidity parameter `b` is configurable per market (admin sets it; higher
`b` = less price movement per trade).

- Prices always sum to 1 (a valid probability distribution)
- Server quotes every input change — no client-side math drift
- Buy/sell wrapped in `withWriteLock` so balance + market shares + position +
  trade row all advance atomically
- Resolution: each share of the winning outcome pays ₪1; losing positions wiped

---

## Configurable from the admin panel (no code changes)

Site name · tagline · primary color (live theme variable) · currency symbol ·
starting balance for new users · category list · hero title/subtitle ·
registration on/off · leaderboard on/off · all market fields (question,
description, outcomes, initial probabilities, liquidity, end date, status) ·
per-user balance adjustments · admin role toggle · market resolution.

---

## Environment variables (optional)

All have safe defaults. Create `server/.env` to override:

```bash
PORT=4000
JWT_SECRET=change-me-in-production
JWT_EXPIRES_IN=7d
DATA_FILE=data.json
DEFAULT_BALANCE=1000
CORS_ORIGIN=*
NODE_ENV=development
```

---

## Available scripts

From the project root:

```bash
npm run install:all   # install root + server + client deps
npm run seed          # reset and seed sample data
npm run dev           # run server + client concurrently
npm run dev:server    # server only
npm run dev:client    # client only
npm run build:client  # build client for production
```

---

## Disclaimer

This is a demo / educational project. No real money is exchanged.
The "wallet" is virtual play money seeded per user.
