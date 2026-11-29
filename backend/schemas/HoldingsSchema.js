const { Schema } = require("mongoose");

const HoldingsSchema = new Schema(
  {
    // Every holding belongs to exactly one user. The controller always sets
    // this from req.user._id and never from the request body.
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    symbol: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    qty: {
      type: Number,
      required: true,
      min: 0,
    },
    // Weighted average buy price, recalculated on every BUY.
    avg: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { timestamps: true }
);

// One row per user + stock. The partial filter keeps older documents that were
// created before userId existed from blocking index creation.
HoldingsSchema.index(
  { userId: 1, symbol: 1 },
  { unique: true, partialFilterExpression: { userId: { $exists: true } } }
);

module.exports = { HoldingsSchema };
