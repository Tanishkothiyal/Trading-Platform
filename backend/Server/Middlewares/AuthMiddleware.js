require("dotenv").config({ quiet: true });
const jwt = require("jsonwebtoken");
const User = require("../Models/UserModel");
const { isTransientMongoError, withMongoRetry } = require("../util/mongoErrors");

// The JWT is stored in an httpOnly cookie, but a Bearer token is also accepted
// so the API can be used by non-browser clients.
const getToken = (req) => {
  const authorization = req.headers && req.headers.authorization;
  if (authorization && authorization.startsWith("Bearer ")) {
    return authorization.split(" ")[1];
  }
  return req.cookies && req.cookies.token;
};

// Middleware: protects a route and exposes the signed-in user on req.user.
const authenticate = async (req, res, next) => {
  const token = getToken(req);

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Please log in to continue.",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.TOKEN_KEY);
    const user = await withMongoRetry(() =>
      User.findById(decoded.id).select("email username createdAt funds")
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "We couldn't find that account. Please log in again.",
      });
    }

    req.user = user;
    return next();
  } catch (error) {
    // A database blip must not look like a bad session, otherwise the user is
    // logged out and has to sign in again for no reason.
    if (isTransientMongoError(error)) return next(error);

    const expired = error && error.name === "TokenExpiredError";
    return res.status(401).json({
      success: false,
      message: expired
        ? "Your session has expired. Please log in again."
        : "Invalid session. Please log in again.",
    });
  }
};

// Controller: kept for backwards compatibility with the existing /verify route.
const userVerification = async (req, res, next) => {
  const token = getToken(req);

  if (!token) {
    return res.status(401).json({
      status: false,
      success: false,
      message: "Please log in to continue.",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.TOKEN_KEY);
    const user = await withMongoRetry(() =>
      User.findById(decoded.id).select("email username")
    );

    if (!user) {
      return res.status(401).json({
        status: false,
        success: false,
        message: "We couldn't find that account. Please log in again.",
      });
    }

    return res.json({
      status: true,
      success: true,
      user: user.username,
      email: user.email,
    });
  } catch (error) {
    if (isTransientMongoError(error)) return next(error);

    return res.status(401).json({
      status: false,
      success: false,
      message: "Invalid or expired session. Please log in again.",
    });
  }
};

module.exports = { authenticate, userVerification };
