const router = require("express").Router();

const { authenticate } = require("../Middlewares/AuthMiddleware");
const { orderLimiter } = require("../Middlewares/rateLimiters");
const {
  createOrder,
  getHoldings,
  getFunds,
  getOrders,
  getPositions,
  getQuotes,
  getPortfolioSummary,
} = require("../Controllers/TradeController");

// Every route below is private. authenticate sets req.user, and every query in
// the controller filters by req.user._id.
router.use(authenticate);

router.get("/holdings", getHoldings);
router.get("/funds", getFunds);
router.get("/orders", getOrders);
router.get("/positions", getPositions);
router.get("/quotes", getQuotes);
router.get("/portfolio/summary", getPortfolioSummary);
router.post("/orders", orderLimiter, createOrder);

// Backwards-compatible aliases. They are protected too, because the
// authenticate middleware above runs before all of them.
router.get("/allHoldings", getHoldings);
router.get("/allProducts", getPositions);
router.get("/allOrders", getOrders);
router.post("/newOrder", orderLimiter, createOrder);

module.exports = router;
