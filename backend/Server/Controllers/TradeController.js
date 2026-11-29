const User = require("../Models/UserModel");
const { HoldingsModel } = require("../../model/HoldingsModel");
const { OrdersModel } = require("../../model/OrdersModel");
const { ProductsModel } = require("../../model/ProductsModel");
const priceService = require("../services/priceService");
const { withMongoRetry } = require("../util/mongoErrors");

const DEFAULT_FUNDS = 100000;
const SYMBOL_PATTERN = /^[A-Z0-9&._-]{1,20}$/;
const MAX_QTY = 1000000;

const round2 = (value) =>
  Math.round((Number(value) + Number.EPSILON) * 100) / 100;

const ok = (res, data, message = "OK", status = 200) =>
  res.status(status).json({ success: true, message, data });

const fail = (res, message, status = 400, data = null) =>
  res.status(status).json({ success: false, message, data });

// Users created before the wallet feature have no funds field. Fill it in the
// first time they touch a trading endpoint, instead of requiring a migration.
// The update is idempotent, so a transient network error can be retried safely.
const ensureFunds = async (userId) => {
  await withMongoRetry(() =>
    User.updateOne(
      { _id: userId, $or: [{ funds: { $exists: false } }, { funds: null }] },
      { $set: { funds: DEFAULT_FUNDS } }
    )
  );
};

const parseOrderInput = (body = {}) => {
  const errors = [];

  // `name` is accepted only for the old /newOrder compatibility route.
  const rawSymbol = body.symbol ?? body.name;
  const symbol =
    typeof rawSymbol === "string" ? rawSymbol.trim().toUpperCase() : "";

  if (!SYMBOL_PATTERN.test(symbol)) {
    errors.push(
      "Symbol is required and may contain only letters, numbers, &, ., _ or -."
    );
  }

  const rawQty = body.qty;
  const qty =
    typeof rawQty === "number"
      ? rawQty
      : typeof rawQty === "string" && rawQty.trim() !== ""
      ? Number(rawQty)
      : NaN;
  if (!Number.isInteger(qty) || qty <= 0 || qty > MAX_QTY) {
    errors.push(`Quantity must be a positive integer up to ${MAX_QTY}.`);
  }

  const mode =
    typeof body.mode === "string" ? body.mode.trim().toUpperCase() : "";
  if (!["BUY", "SELL"].includes(mode)) {
    errors.push("Mode must be BUY or SELL.");
  }

  const rawOrderType = body.orderType;
  const orderType =
    rawOrderType === undefined
      ? "MARKET"
      : typeof rawOrderType === "string"
      ? rawOrderType.trim().toUpperCase()
      : "";
  if (!["MARKET"].includes(orderType)) {
    errors.push("Only MARKET orders are supported.");
  }

  return { errors, symbol, qty, mode, orderType };
};

const recordRejectedOrder = async (payload) => {
  try {
    return await OrdersModel.create({
      ...payload,
      status: "REJECTED",
      realizedPnL: 0,
      reason: String(payload.reason || "").slice(0, 200),
    });
  } catch (error) {
    // A failed audit row must not hide the real rejection from the user.
    console.error("Could not record rejected order:", error.message);
    return null;
  }
};

// Buy: add qty and recalculate the weighted average in one pipeline update.
// The pipeline is atomic, so two simultaneous buys cannot lose an update.
const upsertHoldingForBuy = async (userId, symbol, qty, price) => {
  const pipeline = [
    {
      $set: {
        userId: { $ifNull: ["$userId", userId] },
        symbol: { $ifNull: ["$symbol", symbol] },
        qty: { $add: [{ $ifNull: ["$qty", 0] }, qty] },
        avg: {
          $divide: [
            {
              $add: [
                {
                  $multiply: [
                    { $ifNull: ["$qty", 0] },
                    { $ifNull: ["$avg", 0] },
                  ],
                },
                qty * price,
              ],
            },
            { $add: [{ $ifNull: ["$qty", 0] }, qty] },
          ],
        },
        createdAt: { $ifNull: ["$createdAt", "$$NOW"] },
        updatedAt: "$$NOW",
      },
    },
  ];

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      return await HoldingsModel.findOneAndUpdate(
        { userId, symbol },
        pipeline,
        {
          upsert: true,
          returnDocument: "after",
          updatePipeline: true,
        }
      );
    } catch (error) {
      // Two first-time buys can race on the unique index. Retry once: the
      // second attempt finds the row created by the other request.
      if (error && error.code === 11000 && attempt === 0) continue;
      throw error;
    }
  }

  throw new Error("Could not update holding.");
};

const rollbackBuy = async ({ userId, holding, qty, price, cost }) => {
  try {
    if (holding && holding.qty === qty) {
      await HoldingsModel.deleteOne({ _id: holding._id, qty: holding.qty });
    } else if (holding) {
      const oldQty = holding.qty - qty;
      const oldAvg =
        (holding.avg * holding.qty - qty * price) / Math.max(oldQty, 1);
      await HoldingsModel.updateOne(
        { _id: holding._id, qty: holding.qty },
        { $set: { qty: oldQty, avg: round2(oldAvg) } }
      );
    }
    await User.updateOne({ _id: userId }, { $inc: { funds: cost } });
  } catch (error) {
    console.error("Buy rollback failed:", error.message);
  }
};

const executeBuy = async (req, res, input, price) => {
  const userId = req.user._id;
  const { symbol, qty, orderType } = input;
  const cost = round2(qty * price);

  const user = await User.findOneAndUpdate(
    { _id: userId, funds: { $gte: cost } },
    { $inc: { funds: -cost } },
    { returnDocument: "after" }
  ).select("funds");

  if (!user) {
    const order = await recordRejectedOrder({
      userId,
      symbol,
      mode: "BUY",
      orderType,
      qty,
      price,
      reason: "Insufficient funds.",
    });
    return fail(
      res,
      `Insufficient funds. This order needs ₹${cost.toFixed(2)}.`,
      400,
      { order }
    );
  }

  let holding;
  try {
    holding = await upsertHoldingForBuy(userId, symbol, qty, price);
  } catch (error) {
    await User.updateOne({ _id: userId }, { $inc: { funds: cost } });
    throw error;
  }

  let order;
  try {
    order = await OrdersModel.create({
      userId,
      symbol,
      mode: "BUY",
      orderType,
      qty,
      price,
      status: "EXECUTED",
      realizedPnL: 0,
    });
  } catch (error) {
    await rollbackBuy({ userId, holding, qty, price, cost });
    throw error;
  }

  return ok(
    res,
    {
      order,
      holding,
      balance: round2(user.funds),
    },
    "Buy order executed.",
    201
  );
};

const executeSell = async (req, res, input, price) => {
  const userId = req.user._id;
  const { symbol, qty, orderType } = input;

  // The filter includes qty >= requested qty, so two concurrent sells cannot
  // sell the same shares twice.
  const holding = await HoldingsModel.findOneAndUpdate(
    { userId, symbol, qty: { $gte: qty } },
    { $inc: { qty: -qty } },
    { returnDocument: "before" }
  );

  if (!holding) {
    const order = await recordRejectedOrder({
      userId,
      symbol,
      mode: "SELL",
      orderType,
      qty,
      price,
      reason: "Insufficient holdings.",
    });
    return fail(
      res,
      `You do not hold enough ${symbol} to sell ${qty}.`,
      400,
      { order }
    );
  }

  const credit = round2(qty * price);
  const realizedPnL = round2((price - holding.avg) * qty);

  let user;
  try {
    user = await User.findOneAndUpdate(
      { _id: userId },
      { $inc: { funds: credit } },
      { returnDocument: "after" }
    ).select("funds");
  } catch (error) {
    await HoldingsModel.updateOne(
      { _id: holding._id },
      { $inc: { qty: qty } }
    );
    throw error;
  }

  let order;
  try {
    order = await OrdersModel.create({
      userId,
      symbol,
      mode: "SELL",
      orderType,
      qty,
      price,
      status: "EXECUTED",
      realizedPnL,
    });
  } catch (error) {
    await User.updateOne({ _id: userId }, { $inc: { funds: -credit } });
    await HoldingsModel.updateOne(
      { _id: holding._id },
      { $inc: { qty: qty } }
    );
    throw error;
  }

  const remainingQty = holding.qty - qty;
  if (remainingQty === 0) {
    await HoldingsModel.deleteOne({ _id: holding._id, qty: 0 });
  }

  return ok(
    res,
    {
      order,
      holding: remainingQty > 0 ? { ...holding.toObject(), qty: remainingQty } : null,
      balance: round2(user ? user.funds : 0),
    },
    "Sell order executed.",
    201
  );
};

const createOrder = async (req, res) => {
  const input = parseOrderInput(req.body || {});

  if (input.errors.length) {
    return fail(res, input.errors.join(" "), 400);
  }

  await ensureFunds(req.user._id);

  let quote;
  try {
    quote = await priceService.getQuote(input.symbol);
  } catch (error) {
    return fail(res, "Live price is unavailable. Please try again.", 503);
  }

  const price = round2(quote.price);
  if (!Number.isFinite(price) || price <= 0) {
    return fail(res, "Live price is unavailable. Please try again.", 503);
  }

  if (input.mode === "BUY") {
    return executeBuy(req, res, input, price);
  }
  return executeSell(req, res, input, price);
};

const buildHoldingRows = (holdings, quotes) => {
  const quoteMap = new Map(quotes.map((quote) => [quote.symbol, quote]));

  return holdings.map((holding) => {
    const quote = quoteMap.get(holding.symbol);
    const currentPrice = round2(quote ? quote.price : holding.avg);
    const investment = round2(holding.avg * holding.qty);
    const currentValue = round2(currentPrice * holding.qty);
    const pnl = round2(currentValue - investment);

    return {
      _id: holding._id,
      symbol: holding.symbol,
      name: holding.symbol,
      qty: holding.qty,
      avg: round2(holding.avg),
      price: currentPrice,
      currentPrice,
      investment,
      currentValue,
      pnl,
      pnlPercent: investment ? round2((pnl / investment) * 100) : 0,
      dayChange: round2((quote ? quote.change : 0) * holding.qty),
      dayChangePercent: round2(quote ? quote.changePercent : 0),
      isLoss: pnl < 0,
      stale: quote ? Boolean(quote.stale) : true,
    };
  });
};

const getHoldings = async (req, res) => {
  const holdings = await withMongoRetry(() =>
    HoldingsModel.find({
      userId: req.user._id,
      qty: { $gt: 0 },
    })
      .sort({ symbol: 1 })
      .lean()
  );

  const quotes = await priceService.getQuotes(
    holdings.map((holding) => holding.symbol)
  );
  const rows = buildHoldingRows(holdings, quotes);

  const totals = rows.reduce(
    (acc, row) => {
      acc.investment = round2(acc.investment + row.investment);
      acc.currentValue = round2(acc.currentValue + row.currentValue);
      acc.pnl = round2(acc.pnl + row.pnl);
      acc.dayChange = round2(acc.dayChange + row.dayChange);
      return acc;
    },
    { investment: 0, currentValue: 0, pnl: 0, dayChange: 0 }
  );

  totals.pnlPercent = totals.investment
    ? round2((totals.pnl / totals.investment) * 100)
    : 0;

  return ok(res, { holdings: rows, totals }, "Holdings loaded.");
};

const getFunds = async (req, res) => {
  await ensureFunds(req.user._id);

  const [user, holdings] = await Promise.all([
    withMongoRetry(() =>
      User.findById(req.user._id).select("funds").lean()
    ),
    withMongoRetry(() =>
      HoldingsModel.find({
        userId: req.user._id,
        qty: { $gt: 0 },
      }).lean()
    ),
  ]);

  const quotes = await priceService.getQuotes(
    holdings.map((holding) => holding.symbol)
  );
  const rows = buildHoldingRows(holdings, quotes);

  const invested = round2(
    rows.reduce((sum, row) => sum + row.investment, 0)
  );
  const currentValue = round2(
    rows.reduce((sum, row) => sum + row.currentValue, 0)
  );
  const balance = round2((user && user.funds) || 0);

  return ok(
    res,
    {
      balance,
      invested,
      currentValue,
      totalPortfolioValue: round2(balance + currentValue),
      totalPnL: round2(currentValue - invested),
      totalPnLPercent: invested
        ? round2(((currentValue - invested) / invested) * 100)
        : 0,
      holdingsCount: rows.length,
    },
    "Funds loaded."
  );
};

const getOrders = async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(
    100,
    Math.max(1, Number.parseInt(req.query.limit, 10) || 20)
  );
  const filter = { userId: req.user._id };

  const [orders, total] = await withMongoRetry(() =>
    Promise.all([
      OrdersModel.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      OrdersModel.countDocuments(filter),
    ])
  );

  return ok(
    res,
    {
      orders,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    },
    "Orders loaded."
  );
};

const getPositions = async (req, res) => {
  const positions = await withMongoRetry(() =>
    ProductsModel.find({ userId: req.user._id })
      .sort({ name: 1 })
      .lean()
  );

  return ok(res, { positions }, "Positions loaded.");
};

const getQuotes = async (req, res) => {
  const raw = Array.isArray(req.query.symbols)
    ? req.query.symbols.join(",")
    : String(req.query.symbols || "");

  const symbols = [
    ...new Set(
      raw
        .split(",")
        .map((symbol) => symbol.trim().toUpperCase())
        .filter(Boolean)
    ),
  ];

  if (!symbols.length) {
    return fail(res, "Provide at least one symbol in ?symbols=.", 400);
  }
  if (symbols.length > 25) {
    return fail(res, "You can request at most 25 symbols at a time.", 400);
  }

  const invalid = symbols.find((symbol) => !SYMBOL_PATTERN.test(symbol));
  if (invalid) {
    return fail(res, `Invalid symbol: ${invalid}.`, 400);
  }

  const quotes = await priceService.getQuotes(symbols);
  return ok(res, { quotes }, "Quotes loaded.");
};

const getPortfolioSummary = async (req, res) => {
  await ensureFunds(req.user._id);

  const [user, holdings] = await Promise.all([
    withMongoRetry(() =>
      User.findById(req.user._id).select("funds").lean()
    ),
    withMongoRetry(() =>
      HoldingsModel.find({
        userId: req.user._id,
        qty: { $gt: 0 },
      }).lean()
    ),
  ]);

  const quotes = await priceService.getQuotes(
    holdings.map((holding) => holding.symbol)
  );
  const rows = buildHoldingRows(holdings, quotes);

  const totalInvested = round2(
    rows.reduce((sum, row) => sum + row.investment, 0)
  );
  const currentValue = round2(
    rows.reduce((sum, row) => sum + row.currentValue, 0)
  );
  const totalPnL = round2(currentValue - totalInvested);
  const dayPnL = round2(rows.reduce((sum, row) => sum + row.dayChange, 0));
  const balance = round2((user && user.funds) || 0);

  const allocation = rows.map((row) => ({
    symbol: row.symbol,
    value: row.currentValue,
    percent: currentValue ? round2((row.currentValue / currentValue) * 100) : 0,
  }));

  return ok(
    res,
    {
      totalInvested,
      currentValue,
      totalPnL,
      totalPnLPercent: totalInvested
        ? round2((totalPnL / totalInvested) * 100)
        : 0,
      dayPnL,
      dayPnLPercent: currentValue ? round2((dayPnL / currentValue) * 100) : 0,
      balance,
      totalPortfolioValue: round2(balance + currentValue),
      holdingsCount: rows.length,
      allocation,
    },
    "Portfolio summary loaded."
  );
};

module.exports = {
  createOrder,
  getHoldings,
  getFunds,
  getOrders,
  getPositions,
  getQuotes,
  getPortfolioSummary,
};
