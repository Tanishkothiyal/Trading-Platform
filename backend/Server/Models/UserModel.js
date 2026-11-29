const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, "Your email address is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    username: {
      type: String,
      required: [true, "Your username is required"],
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Your password is required"],
      select: false,
    },
    // Paper-trading wallet. Orders debit/credit this value; it is never taken
    // from the request body.
    funds: {
      type: Number,
      default: 100000,
      min: 0,
    },
  },
  { timestamps: true }
);

// Hash only when the password is new or changed. The controller passes the
// plain password once; re-saving a user must not hash an already hashed value.
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 12);
});

module.exports = mongoose.model("User", userSchema);
