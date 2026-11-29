const { Schema } = require("mongoose");

// The "Products" collection is the existing positions store. Each row now
// belongs to a single user so positions can no longer leak between accounts.
const ProductsSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    product: String,
    name: String,
    qty: Number,
    avg: Number,
    price: Number,
    net: String,
    day: String,
    isLoss: Boolean,
  },
  { timestamps: true }
);

module.exports = { ProductsSchema };
