process.env.NODE_ENV = "test";
process.env.TOKEN_KEY = process.env.TOKEN_KEY || "test-token-key";
process.env.SEED_NEW_USER = "false";
process.env.DISABLE_RATE_LIMIT = "true";

require("dotenv").config({ quiet: true });

const dns = require("dns");
const mongoose = require("mongoose");
const request = require("supertest");

// Match the production server's DNS fallback for MongoDB Atlas.
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const app = require("../Server/app");
const User = require("../Server/Models/UserModel");
const { HoldingsModel } = require("../model/HoldingsModel");
const { OrdersModel } = require("../model/OrdersModel");
const priceService = require("../Server/services/priceService");

jest.mock("../Server/services/priceService", () => ({
  getQuote: jest.fn(),
  getQuotes: jest.fn(),
}));

// The tests use a real MongoDB test database. A transient network reset should
// not make an otherwise passing suite fail, so retry individual tests twice.
jest.retryTimes(2);

const makeQuote = (symbol, price, previousClose = price) => ({
  symbol,
  yahooSymbol: `${symbol}.NS`,
  price,
  change: price - previousClose,
  changePercent: previousClose
    ? ((price - previousClose) / previousClose) * 100
    : 0,
  previousClose,
  currency: "INR",
  stale: false,
  updatedAt: new Date().toISOString(),
});

const getTestUri = () => {
  if (process.env.MONGO_URL_TEST) return process.env.MONGO_URL_TEST;

  const base = process.env.MONGO_URL;
  if (!base) {
    throw new Error(
      "Set MONGO_URL_TEST (preferred) or MONGO_URL before running tests."
    );
  }

  const [beforeQuery, query] = base.split("?");
  const slash = beforeQuery.lastIndexOf("/");
  const derived = `${beforeQuery.slice(0, slash + 1)}${beforeQuery.slice(
    slash + 1
  )}_test${query ? `?${query}` : ""}`;

  if (!/\/[^/?]+_test(\?|$)/.test(derived)) {
    throw new Error(
      "Could not derive a safe test database name. Set MONGO_URL_TEST explicitly."
    );
  }
  return derived;
};

const signup = async (suffix = "one") => {
  const agent = request.agent(app);
  const response = await agent.post("/signup").send({
    username: `trader_${suffix}`,
    email: `trader_${suffix}@example.com`,
    password: "password123",
    confirmPassword: "password123",
  });

  expect(response.status).toBe(201);
  return { agent, user: response.body.user };
};

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const connectWithRetry = async (uri, attempts = 3) => {
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 60000,
        socketTimeoutMS: 120000,
        heartbeatFrequencyMS: 10000,
      });
      return;
    } catch (error) {
      if (attempt === attempts) throw error;
      await mongoose.disconnect().catch(() => {});
      await delay(2000);
    }
  }
};

beforeAll(async () => {
  await connectWithRetry(getTestUri());
});

afterAll(async () => {
  try {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.db.dropDatabase();
    }
  } catch (error) {
    console.warn("Could not drop the test database:", error.message);
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    HoldingsModel.deleteMany({}),
    OrdersModel.deleteMany({}),
  ]);

  jest.clearAllMocks();
  priceService.getQuote.mockImplementation(async (symbol) =>
    makeQuote(symbol, 100)
  );
  priceService.getQuotes.mockImplementation(async (symbols) =>
    symbols.map((symbol) => makeQuote(symbol, 100))
  );
});

describe("authentication on data routes", () => {
  const getRoutes = [
    "/holdings",
    "/funds",
    "/orders",
    "/positions",
    "/quotes?symbols=INFY",
    "/portfolio/summary",
    "/allHoldings",
    "/allProducts",
    "/allOrders",
  ];

  test.each(getRoutes)("GET %s returns 401 without a session", async (route) => {
    const response = await request(app).get(route);
    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({ success: false });
  });

  test.each(["/orders", "/newOrder"])(
    "POST %s returns 401 without a session",
    async (route) => {
      const response = await request(app).post(route).send({
        symbol: "INFY",
        qty: 1,
        mode: "BUY",
      });
      expect(response.status).toBe(401);
      expect(response.body).toMatchObject({ success: false });
    }
  );
});

describe("user isolation", () => {
  test("one user cannot see or sell another user's data", async () => {
    const { agent: alice } = await signup("alice");
    const { agent: bob, user: bobUser } = await signup("bob");

    const buy = await alice.post("/orders").send({
      symbol: "INFY",
      qty: 10,
      mode: "BUY",
    });
    expect(buy.status).toBe(201);

    const bobHoldings = await bob.get("/holdings");
    expect(bobHoldings.status).toBe(200);
    expect(bobHoldings.body.data.holdings).toHaveLength(0);

    const bobOrders = await bob.get("/orders");
    expect(bobOrders.body.data.orders).toHaveLength(0);

    const bobFunds = await bob.get("/funds");
    expect(bobFunds.body.data.balance).toBe(100000);

    const bobSell = await bob.post("/orders").send({
      symbol: "INFY",
      qty: 1,
      mode: "SELL",
    });
    expect(bobSell.status).toBe(400);

    const aliceHoldings = await alice.get("/holdings");
    expect(aliceHoldings.body.data.holdings).toHaveLength(1);
    expect(aliceHoldings.body.data.holdings[0].qty).toBe(10);
    expect(aliceHoldings.body.data.holdings[0]._id).toBeTruthy();

    // A userId in the body must never override the signed-in user.
    const forged = await alice.post("/orders").send({
      symbol: "TCS",
      qty: 1,
      mode: "BUY",
      userId: bobUser._id,
    });
    expect(forged.status).toBe(201);

    const bobHoldingsAfter = await bob.get("/holdings");
    expect(bobHoldingsAfter.body.data.holdings).toHaveLength(0);
  });
});

describe("buying", () => {
  test("deducts funds and calculates weighted average price", async () => {
    const { agent } = await signup("buyer");

    priceService.getQuote.mockResolvedValue(makeQuote("INFY", 100));
    const firstBuy = await agent.post("/orders").send({
      symbol: "INFY",
      qty: 10,
      mode: "BUY",
    });
    expect(firstBuy.status).toBe(201);
    expect(firstBuy.body.data.order.status).toBe("EXECUTED");
    expect(firstBuy.body.data.order.price).toBe(100);
    expect(firstBuy.body.data.balance).toBe(99000);

    priceService.getQuote.mockResolvedValue(makeQuote("INFY", 200));
    const secondBuy = await agent.post("/orders").send({
      symbol: "INFY",
      qty: 10,
      mode: "BUY",
    });
    expect(secondBuy.status).toBe(201);
    expect(secondBuy.body.data.balance).toBe(97000);

    priceService.getQuotes.mockResolvedValue([makeQuote("INFY", 200)]);
    const holdings = await agent.get("/holdings");
    const holding = holdings.body.data.holdings[0];
    expect(holding.qty).toBe(20);
    expect(holding.avg).toBe(150);
    expect(holding.currentPrice).toBe(200);
    expect(holding.currentValue).toBe(4000);
    expect(holding.pnl).toBe(1000);
    expect(holding.pnlPercent).toBe(33.33);

    const funds = await agent.get("/funds");
    expect(funds.body.data).toMatchObject({
      balance: 97000,
      invested: 3000,
      currentValue: 4000,
      totalPortfolioValue: 101000,
      totalPnL: 1000,
    });

    const orders = await agent.get("/orders");
    expect(orders.body.data.orders).toHaveLength(2);
    expect(orders.body.data.orders[0].createdAt).toBeTruthy();
  });

  test("rejects a buy when funds are insufficient", async () => {
    const { agent } = await signup("poor");

    priceService.getQuote.mockResolvedValue(makeQuote("INFY", 60000));
    const response = await agent.post("/orders").send({
      symbol: "INFY",
      qty: 2,
      mode: "BUY",
    });

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/insufficient funds/i);

    const funds = await agent.get("/funds");
    expect(funds.body.data.balance).toBe(100000);

    const holdings = await agent.get("/holdings");
    expect(holdings.body.data.holdings).toHaveLength(0);

    const orders = await agent.get("/orders");
    expect(orders.body.data.orders).toHaveLength(1);
    expect(orders.body.data.orders[0].status).toBe("REJECTED");
  });
});

describe("selling", () => {
  test("credits funds, reduces qty, records realized P&L and deletes at zero", async () => {
    const { agent } = await signup("seller");

    priceService.getQuote.mockResolvedValue(makeQuote("INFY", 100));
    await agent.post("/orders").send({ symbol: "INFY", qty: 10, mode: "BUY" });

    priceService.getQuote.mockResolvedValue(makeQuote("INFY", 120));
    const partialSell = await agent.post("/orders").send({
      symbol: "INFY",
      qty: 4,
      mode: "SELL",
    });
    expect(partialSell.status).toBe(201);
    expect(partialSell.body.data.order.realizedPnL).toBe(80);
    expect(partialSell.body.data.balance).toBe(99480);

    let holdings = await agent.get("/holdings");
    expect(holdings.body.data.holdings[0].qty).toBe(6);

    const fullSell = await agent.post("/orders").send({
      symbol: "INFY",
      qty: 6,
      mode: "SELL",
    });
    expect(fullSell.status).toBe(201);
    expect(fullSell.body.data.balance).toBe(100200);
    expect(fullSell.body.data.holding).toBeNull();

    holdings = await agent.get("/holdings");
    expect(holdings.body.data.holdings).toHaveLength(0);

    const orders = await agent.get("/orders");
    const sellOrders = orders.body.data.orders.filter(
      (order) => order.mode === "SELL"
    );
    expect(sellOrders).toHaveLength(2);
    expect(sellOrders.reduce((sum, order) => sum + order.realizedPnL, 0)).toBe(
      200
    );
  });

  test("rejects a sell when the user does not hold enough shares", async () => {
    const { agent } = await signup("short");

    const response = await agent.post("/orders").send({
      symbol: "INFY",
      qty: 1,
      mode: "SELL",
    });

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/do not hold enough/i);

    const funds = await agent.get("/funds");
    expect(funds.body.data.balance).toBe(100000);

    const orders = await agent.get("/orders");
    expect(orders.body.data.orders[0].status).toBe("REJECTED");
  });
});

describe("validation and server-side prices", () => {
  test("ignores client price and validates quantity, mode, symbol and order type", async () => {
    const { agent } = await signup("validator");

    priceService.getQuote.mockResolvedValue(makeQuote("INFY", 100));
    const response = await agent.post("/orders").send({
      symbol: "INFY",
      qty: 1,
      mode: "BUY",
      price: 1,
      orderType: "MARKET",
    });
    expect(response.status).toBe(201);
    expect(response.body.data.order.price).toBe(100);

    const invalidCases = [
      { symbol: "INFY", qty: 0, mode: "BUY" },
      { symbol: "INFY", qty: 1.5, mode: "BUY" },
      { symbol: "INFY", qty: true, mode: "BUY" },
      { symbol: "INFY", qty: 1, mode: "HOLD" },
      { symbol: "BAD SYMBOL", qty: 1, mode: "BUY" },
      { symbol: "INFY", qty: 1, mode: "BUY", orderType: "LIMIT" },
    ];

    for (const body of invalidCases) {
      const invalid = await agent.post("/orders").send(body);
      expect(invalid.status).toBe(400);
      expect(invalid.body.success).toBe(false);
    }
  });

  test("returns quotes and validates the symbols query", async () => {
    const { agent } = await signup("quotes");

    const response = await agent.get("/quotes?symbols=INFY,TCS");
    expect(response.status).toBe(200);
    expect(response.body.data.quotes).toHaveLength(2);
    expect(response.body.data.quotes[0]).toHaveProperty("price");
    expect(response.body.data.quotes[0]).toHaveProperty("changePercent");

    const invalid = await agent.get("/quotes?symbols=BAD%20SYMBOL");
    expect(invalid.status).toBe(400);

    const empty = await agent.get("/quotes");
    expect(empty.status).toBe(400);
  });

  test("returns a portfolio summary with allocation", async () => {
    const { agent } = await signup("summary");

    priceService.getQuote.mockResolvedValue(makeQuote("INFY", 100));
    await agent.post("/orders").send({ symbol: "INFY", qty: 10, mode: "BUY" });

    priceService.getQuotes.mockResolvedValue([
      makeQuote("INFY", 120, 110),
    ]);

    const response = await agent.get("/portfolio/summary");
    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({
      totalInvested: 1000,
      currentValue: 1200,
      totalPnL: 200,
      totalPnLPercent: 20,
      dayPnL: 100,
      balance: 99000,
      totalPortfolioValue: 100200,
      holdingsCount: 1,
    });
    expect(response.body.data.allocation).toEqual([
      { symbol: "INFY", value: 1200, percent: 100 },
    ]);
  });
});
