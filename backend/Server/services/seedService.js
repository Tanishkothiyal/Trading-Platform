const { HoldingsModel } = require("../../model/HoldingsModel");

// A small demo portfolio so a brand-new account has something to show on the
// dashboard. These are paper holdings and do not reduce the user's cash.
const STARTER_HOLDINGS = [
  { symbol: "INFY", qty: 1, avg: 1350.5 },
  { symbol: "TCS", qty: 1, avg: 3041.7 },
  { symbol: "RELIANCE", qty: 1, avg: 2193.7 },
];

// Called once after signup. `upsert` makes the operation safe to retry.
const seedNewUser = async (userId) => {
  if (process.env.SEED_NEW_USER === "false") return;

  const operations = STARTER_HOLDINGS.map((holding) => ({
    updateOne: {
      filter: { userId, symbol: holding.symbol },
      update: { $setOnInsert: { userId, ...holding } },
      upsert: true,
    },
  }));

  await HoldingsModel.bulkWrite(operations);
};

module.exports = { seedNewUser, STARTER_HOLDINGS };
