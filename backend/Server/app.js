const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const helmet = require("helmet");

const authRoute = require("./Routes/AuthRoute");
const tradeRoute = require("./Routes/TradeRoute");
const {
  isTransientMongoError,
  describeMongoError,
} = require("./util/mongoErrors");

const app = express();

// The marketing site (3000) and the dashboard (3001) are separate origins, so
// the auth cookie must be sent with credentials and the origin must be explicit.
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim())
  : [
      "http://localhost:3000",
      "http://localhost:3001",
      "http://127.0.0.1:3000",
      "http://127.0.0.1:3001",
    ];

app.use(helmet());
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));
app.use(cookieParser());

app.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "Server is healthy.",
    data: { status: "ok", uptime: process.uptime() },
  });
});

app.use("/", authRoute);
app.use("/", tradeRoute);

// Unknown API routes get a JSON response instead of the default HTML page.
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Endpoint not found.",
    data: null,
  });
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  // Atlas occasionally resets an idle connection (ECONNRESET), which clears the
  // driver's connection pool. That is a temporary outage, not a server bug, so
  // answer 503 and let the client retry instead of logging a scary stack trace.
  if (isTransientMongoError(error)) {
    console.warn(
      `Database temporarily unavailable on ${req.method} ${req.originalUrl}: ${describeMongoError(
        error
      )}`
    );
    return res.status(503).json({
      success: false,
      message:
        "The database is temporarily unavailable. Please try again in a moment.",
      data: null,
      retryable: true,
    });
  }

  console.error("Unhandled API error:", error);
  return res.status(error.status || 500).json({
    success: false,
    message: error.status
      ? error.message
      : "Something went wrong on the server. Please try again.",
    data: null,
  });
});

module.exports = app;
