const { Schema } = require("mongoose");

const OrdersSchema = new Schema(
  {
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
    mode: {
      type: String,
      enum: ["BUY", "SELL"],
      required: true,
    },
    orderType: {
      type: String,
      enum: ["MARKET"],
      default: "MARKET",
    },
    qty: {
      type: Number,
      required: true,
      min: 1,
    },
    // The server writes this value from the price service. A client-supplied
    // price is intentionally ignored.
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ["EXECUTED", "REJECTED"],
      required: true,
    },
    realizedPnL: {
      type: Number,
      default: 0,
    },
    reason: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

OrdersSchema.index({ userId: 1, createdAt: -1 });

module.exports = { OrdersSchema };
