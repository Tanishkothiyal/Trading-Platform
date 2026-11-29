# Zerodha-style Paper Trading Platform

A MERN paper-trading platform with a marketing/auth site, a trading dashboard,
a protected Express API, a virtual ₹1,00,000 wallet, simulated BUY/SELL orders,
and delayed live NSE quotes with portfolio analytics.

> This is a learning project. No real money, brokerage, or exchange connection is
> involved. Quotes are delayed and come from the unofficial `yahoo-finance2`
> package.

---

## Features

- **Authentication** — signup, login, logout, and `/me` using a JWT stored in an
  httpOnly cookie. The marketing app (port 3000) and dashboard (port 3001) share
  the same auth flow.
- **Protected data** — every holdings, orders, positions, funds, quotes, and
  portfolio route requires `authenticate`.
- **Per-user data isolation** — holdings, orders, and positions store a `userId`;
  every query filters by `req.user._id`.
- **Paper wallet** — each user starts with ₹1,00,000 in virtual cash. New users
  also get three small starter holdings for the demo dashboard.
- **Real simulated trading** — server-side execution price, weighted average buy
  price, realized P&L on sells, insufficient-funds and insufficient-holdings
  rejection, and rejected-order audit rows.
- **Atomic updates** — conditional MongoDB updates prevent overspending and
  overselling during double-clicks or concurrent requests.
- **Live/delayed quotes** — `GET /quotes` fetches NSE quotes from Yahoo Finance,
  caches them for ~20 seconds, and falls back to the last cached/static price.
- **Portfolio analytics** — current value, invested value, total P&L, day P&L,
  allocation per stock, and Chart.js doughnut/bar charts.
- **Dashboard** — live watchlist polling every 15 seconds, BUY and SELL buttons,
  real holdings/orders/funds/summary pages, pagination, and inline errors.
- **Security** — helmet, express-rate-limit on auth and order routes, input
  validation, and a single shared Axios client with 401 redirect handling.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Marketing/auth UI | React, React Router, Axios, react-toastify |
| Trading dashboard | React, React Router, MUI, Chart.js, react-chartjs-2, Axios |
| Backend | Node.js, Express 5, Mongoose 9 |
| Database | MongoDB / MongoDB Atlas |
| Auth | JWT, bcryptjs, httpOnly cookies |
| Market data | `yahoo-finance2` (NSE symbols such as `RELIANCE.NS`) |
| Security | helmet, express-rate-limit, CORS with credentials |
| Tests | Jest, Supertest |

**Node version:** Node 22 or newer is recommended because `yahoo-finance2` v4
targets modern Node releases.

---

## Architecture

```text
Browser
  |
  |-- frontend :3000  (marketing site + login/signup)
  |       |
  |       | POST /signup, /login  (httpOnly cookie)
  |       v
  |-- dashboard :3001 (trading UI)
  |       |
  |       | Axios instance: baseURL + withCredentials
  |       v
  +--> Express API :3002
          |
          |-- AuthRoute
          |     /signup, /login, /logout, /me, /verify
          |
          |-- TradeRoute (authenticate middleware on every route)
                /holdings, /funds, /orders, /positions
                /quotes, /portfolio/summary
                /allHoldings, /allProducts, /allOrders, /newOrder (aliases)
                    |
                    |-- TradeController
                    |     validation -> funds/holdings updates -> order record
                    |
                    |-- priceService
                    |     Yahoo Finance -> in-memory cache -> stale/static fallback
                    |
                    |-- seedService
                          starter holdings for new signups
          |
          v
        MongoDB
          users      { email, username, password, funds, timestamps }
          holdings   { userId, symbol, qty, avg, timestamps }
          orders     { userId, symbol, mode, qty, price, status,
                       realizedPnL, reason, timestamps }
          products   { userId, product, name, qty, avg, ... }  // positions
```

### Folder structure

```text
backend/
  index.js                       # dotenv, DNS, Mongo connection, listen
  Server/
    app.js                       # Express app, helmet, CORS, routes, errors
    Routes/                      # AuthRoute, TradeRoute
    Controllers/                 # AuthController, TradeController
    Middlewares/                 # AuthMiddleware, rateLimiters
    Models/UserModel.js          # funds, hashed password
    services/                    # priceService, seedService
    util/SecretToken.js
  schemas/                       # Holdings, Orders, Products
  model/                         # Mongoose models
  tests/trade.test.js
  .env.example

frontend/                        # marketing site, login, signup
dashboard/                       # trading dashboard
  src/api.js                     # shared Axios instance
  src/auth.js                    # API_BASE_URL, redirect helpers
  src/components/                # WatchList, Holdings, Orders, Funds, Summary...
```

---

## API Endpoints

All successful trading responses use:

```json
{ "success": true, "message": "…", "data": { } }
```

All failures use:

```json
{ "success": false, "message": "…", "data": null }
```

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| POST | `/signup` | Public | Create account, set cookie, seed starter holdings |
| POST | `/login` | Public | Log in and set cookie |
| POST | `/logout` | Public | Clear auth cookie |
| POST | `/verify` | Cookie/Bearer | Backwards-compatible session check |
| GET | `/me` | Yes | Current user |
| GET | `/holdings` | Yes | User's holdings + server-computed totals |
| GET | `/funds` | Yes | Cash, invested value, portfolio value, P&L |
| GET | `/orders?page=1&limit=20` | Yes | User's orders, newest first, paginated |
| POST | `/orders` | Yes + rate limit | Place a MARKET BUY or SELL |
| GET | `/positions` | Yes | User's positions |
| GET | `/quotes?symbols=INFY,TCS` | Yes | Delayed quotes, day change, day change % |
| GET | `/portfolio/summary` | Yes | Totals, day P&L, allocation |
| GET | `/allHoldings` | Yes | Legacy alias for `/holdings` |
| GET | `/allProducts` | Yes | Legacy alias for `/positions` |
| GET | `/allOrders` | Yes | Legacy alias for `/orders` |
| POST | `/newOrder` | Yes + rate limit | Legacy alias for `/orders` |
| GET | `/health` | Public | Health check |

### Order request

```json
{
  "symbol": "INFY",
  "qty": 10,
  "mode": "BUY",
  "orderType": "MARKET"
}
```

- `symbol` is required and validated.
- `qty` must be a positive integer.
- `mode` must be `BUY` or `SELL`.
- `orderType` must be `MARKET`.
- `price`, `userId`, and totals in the request body are ignored. The server gets
  the execution price from `priceService` and the user from the JWT.

### Holdings response (abridged)

```json
{
  "success": true,
  "message": "Holdings loaded.",
  "data": {
    "holdings": [
      {
        "symbol": "INFY",
        "qty": 10,
        "avg": 150,
        "currentPrice": 160,
        "currentValue": 1600,
        "pnl": 100,
        "pnlPercent": 6.67,
        "dayChange": 12,
        "dayChangePercent": 0.75
      }
    ],
    "totals": {
      "investment": 1500,
      "currentValue": 1600,
      "pnl": 100,
      "pnlPercent": 6.67,
      "dayChange": 12
    }
  }
}
```

---

## Setup

### 1. Backend

```bash
cd backend
cp .env.example .env
# edit .env: MONGO_URL, TOKEN_KEY, CORS_ORIGIN
npm install
npm start
```

The API runs at `http://localhost:3002`.

Required environment variables:

| Variable | Purpose |
| --- | --- |
| `PORT` | API port, default `3002` |
| `MONGO_URL` | MongoDB connection string |
| `MONGO_URL_TEST` | Optional separate test database |
| `TOKEN_KEY` | Long random JWT secret |
| `CORS_ORIGIN` | Comma-separated allowed browser origins |
| `PRICE_CACHE_TTL_MS` | Quote cache lifetime, default `20000` |
| `PRICE_REQUEST_TIMEOUT_MS` | Upstream quote timeout, default `10000` |
| `SEED_NEW_USER` | `true`/`false` starter holdings |
| `DISABLE_RATE_LIMIT` | `true` only for local debugging |

### 2. Marketing/auth frontend

```bash
cd frontend
cp .env.example .env
npm install
npm start
```

Runs at `http://localhost:3000`.

### 3. Trading dashboard

```bash
cd dashboard
cp .env.example .env
npm install
npm start
```

Runs at `http://localhost:3001`.

### 4. Build check

```bash
cd dashboard
npm run build
```

---

## Tests

```bash
cd backend
npm test
```

The suite uses Jest + Supertest and mocks `priceService`, so no Yahoo Finance
calls are made during tests.

Tests cover:

- every data route returns `401` without a session;
- one user cannot see or sell another user's holdings/orders;
- BUY debits cash and updates the weighted average correctly;
- SELL credits cash, reduces quantity, records realized P&L, and deletes the
  holding at zero;
- insufficient funds is rejected and recorded as `REJECTED`;
- insufficient holdings is rejected;
- client-supplied price/userId is ignored;
- input validation and quote-symbol validation;
- portfolio summary and allocation.

**Test database:** set `MONGO_URL_TEST` to a dedicated test database. If it is
not set, the suite derives `<database>_test` from `MONGO_URL`. The test database
is dropped after the run. Never point `MONGO_URL_TEST` at a database containing
data you want to keep.

---

## Design Decisions

1. **The JWT decides the user.** `req.user._id` is the only source of ownership.
   `userId` from `req.body` is ignored, and every query filters by the signed-in
   user.
2. **The server decides the price.** Clients send only `symbol`, `qty`, `mode`,
   and `orderType`. The execution price comes from `priceService`, which caches
   quotes and falls back to the last known/static price.
3. **Atomic conditional updates instead of a transaction.** A BUY first does a
   conditional `findOneAndUpdate` on the wallet (`funds >= cost`). A SELL only
   decrements a holding when `qty >= requestedQty`. This prevents overspending
   and overselling from double-clicks or concurrent requests and works on a
   standalone MongoDB as well as Atlas.
4. **Weighted average in one pipeline update.** The holding update uses an
   aggregation pipeline:
   `newAvg = (oldQty × oldAvg + qty × price) / (oldQty + qty)`.
   This avoids a read-modify-write race.
5. **Rejected orders are still recorded.** Business rejections such as
   insufficient funds or holdings create an order row with `status: "REJECTED"`
   and a human-readable `reason`, so the order history is auditable.
6. **Quotes are cached and degrade gracefully.** A 20-second cache avoids
   hammering Yahoo. If the provider fails, the service returns the last cached
   price or a static demo price and marks it `stale`.
7. **The positions store is the existing `Products` collection.** To avoid
   breaking the original project structure, `Products` now carries `userId` and
   is exposed as `/positions` plus the legacy `/allProducts` alias.
8. **Starter holdings are a demo gift.** New users get ₹1,00,000 cash and three
   small holdings (`INFY`, `TCS`, `RELIANCE`). Starter holdings do not reduce the
   cash balance. Set `SEED_NEW_USER=false` to start empty.
9. **One Axios instance in the dashboard.** `dashboard/src/api.js` sets
   `API_BASE_URL`, `withCredentials: true`, and redirects to login on `401`.
   Components no longer hardcode `http://localhost:3002`.
10. **Existing pre-migration documents are ignored.** Documents created before
    `userId` existed have no owner and are not returned. Delete them or migrate
    them manually before using an old database.

---

## Edge Cases Handled

- Double-click BUY: the wallet update is conditional, so cash cannot go below 0.
- Concurrent BUY of the same stock: the unique `{ userId, symbol }` index plus a
  retry handles the first-insert race.
- Double-click SELL: the `qty >= requestedQty` filter prevents overselling.
- Sell entire position: the holding row is deleted when quantity reaches 0.
- Quote API failure: cached or static fallback price with `stale: true`.
- Old accounts without `funds`: filled with ₹1,00,000 on first trading request.
- Order-history create failure: the buy/sell update is rolled back.
- Empty portfolio: funds, holdings, and summary pages show zero/empty states.
- Expired session: dashboard redirects to the marketing site login page.
- Invalid symbol/qty/mode/order type: `400` with a clear message, no order row.
- Atlas `ECONNRESET` / "connection pool cleared" blips: the driver retries,
  idempotent reads retry with backoff, and an exhausted retry returns `503` with
  `retryable: true` instead of a `500` or a spurious logout.

---

## Known Limitations

- Quotes are delayed and provided by an unofficial Yahoo Finance package.
- Only MARKET orders are supported; there is no order book or limit matching.
- No short selling.
- No real brokerage, settlement, taxes, or margin calculations.
- Positions page is intentionally minimal; the project focuses on delivery
  holdings.
- The test suite needs a reachable MongoDB test database. The price service is
  mocked, but the database is real.
