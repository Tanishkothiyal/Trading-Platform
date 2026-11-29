const User = require("../Models/UserModel");
const { createSecretToken } = require("../util/SecretToken");
const { seedNewUser } = require("../services/seedService");
const { withMongoRetry, isTransientMongoError } = require("../util/mongoErrors");
const bcrypt = require("bcryptjs");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const USERNAME_PATTERN = /^[A-Za-z0-9._-]{3,30}$/;
const MIN_PASSWORD_LENGTH = 8;
const TOKEN_MAX_AGE = 3 * 24 * 60 * 60 * 1000; // 3 days, matches the JWT expiry

const isProduction = () => process.env.NODE_ENV === "production";

const cookieOptions = () => ({
  httpOnly: true,
  secure: isProduction(),
  sameSite: isProduction() ? "none" : "lax",
  path: "/",
  maxAge: TOKEN_MAX_AGE,
});

const clearCookieOptions = () => ({
  httpOnly: true,
  secure: isProduction(),
  sameSite: isProduction() ? "none" : "lax",
  path: "/",
});

const publicUser = (user) => ({
  _id: user._id,
  id: user._id,
  email: user.email,
  username: user.username,
  createdAt: user.createdAt,
  funds: user.funds,
});

const sendToken = (res, user, statusCode, message) => {
  const token = createSecretToken(user._id);
  res.cookie("token", token, cookieOptions());
  return res.status(statusCode).json({
    success: true,
    message,
    user: publicUser(user),
  });
};

const handleDuplicateKeyError = (error, res) => {
  const field = error.keyPattern && error.keyPattern.username ? "username" : "email";
  return res.status(409).json({
    success: false,
    message:
      field === "username"
        ? "This username is already taken. Please choose another one."
        : "An account with this email already exists. Try logging in instead.",
  });
};

module.exports.Signup = async (req, res, next) => {
  try {
    const body = req.body || {};
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const username = typeof body.username === "string" ? body.username.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    const errors = [];
    if (!EMAIL_PATTERN.test(email)) {
      errors.push("Enter a valid email address.");
    }
    if (!USERNAME_PATTERN.test(username)) {
      errors.push("Username must be 3-30 characters and use only letters, numbers, dots, dashes or underscores.");
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      errors.push(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
    }
    if (body.confirmPassword !== undefined && body.confirmPassword !== password) {
      errors.push("Passwords do not match.");
    }

    if (errors.length) {
      return res.status(400).json({ success: false, message: errors.join(" ") });
    }

    const existingEmail = await withMongoRetry(() => User.findOne({ email }));
    if (existingEmail) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists. Try logging in instead.",
      });
    }

    const existingUsername = await withMongoRetry(() =>
      User.findOne({ username })
    );
    if (existingUsername) {
      return res.status(409).json({
        success: false,
        message: "This username is already taken. Please choose another one.",
      });
    }

    // The model's pre-save hook hashes the password exactly once.
    const user = await User.create({ email, username, password });

    // Give the new account a small paper portfolio. A seed failure must not
    // block signup, so it is logged and ignored.
    try {
      await seedNewUser(user._id);
    } catch (seedError) {
      console.error("New user seed failed:", seedError.message);
    }

    return sendToken(res, user, 201, "Account created successfully. Welcome to Zerodha!");
  } catch (error) {
    if (error && error.code === 11000) {
      return handleDuplicateKeyError(error, res);
    }
    if (error && error.name === "ValidationError") {
      const firstMessage = Object.values(error.errors || {})[0];
      return res.status(400).json({
        success: false,
        message: firstMessage ? firstMessage.message : "Please check the details you entered.",
      });
    }

    // Let the global handler turn a database outage into a 503.
    if (isTransientMongoError(error)) return next(error);

    console.error("Signup Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while creating your account. Please try again.",
    });
  }
};

module.exports.Login = async (req, res, next) => {
  try {
    const body = req.body || {};
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please enter both your email and password.",
      });
    }

    // select("+password") is required because the field is select: false.
    const user = await withMongoRetry(() =>
      User.findOne({ email }).select("+password")
    );

    // Use the same message for both cases so accounts can't be enumerated.
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password. Please try again.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password. Please try again.",
      });
    }

    return sendToken(res, user, 200, "Logged in successfully. Welcome back!");
  } catch (error) {
    if (isTransientMongoError(error)) return next(error);

    console.error("Login Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while logging in. Please try again.",
    });
  }
};

module.exports.Logout = (req, res) => {
  res.clearCookie("token", clearCookieOptions());
  return res.status(200).json({ success: true, message: "You have been logged out." });
};

module.exports.Me = (req, res) => {
  return res.status(200).json({
    success: true,
    user: req.user ? publicUser(req.user) : null,
  });
};
