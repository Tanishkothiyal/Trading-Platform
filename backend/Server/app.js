const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const helmet = require("helmet");

const authRoute = require("./Routes/AuthRoute");
const tradeRoute = require("./Routes/TradeRoute");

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
  console.error("Unhandled API error:", error);
  if (res.headersSent) return next(error);
  return res.status(error.status || 500).json({
    success: false,
    message: error.status
      ? error.message
      : "Something went wrong on the server. Please try again.",
    data: null,
  });
});

module.exports = app;
