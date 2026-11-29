require("dotenv").config({ quiet: true });

const dns = require("dns");
const mongoose = require("mongoose");

const app = require("./Server/app");
const { describeMongoError } = require("./Server/util/mongoErrors");

// Some local networks fail to resolve MongoDB Atlas SRV records with their
// default DNS server. Google DNS is a reliable fallback.
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const PORT = process.env.PORT || 3002;
const uri = process.env.MONGO_URL;

const MONGO_OPTIONS = {
  serverSelectionTimeoutMS: 30000,
  connectTimeoutMS: 20000,
  socketTimeoutMS: 60000,
  heartbeatFrequencyMS: 10000,
  // Atlas closes idle sockets after a few minutes. Closing them from our side
  // first stops the driver from reusing a dead socket and hitting ECONNRESET,
  // which clears the whole connection pool.
  maxIdleTimeMS: 30000,
  minPoolSize: 0,
  maxPoolSize: 10,
  // Fail fast instead of queueing requests forever when the pool is cleared.
  waitQueueTimeoutMS: 15000,
  // The driver retries reads and single-document writes automatically. This is
  // the first line of defence against the transient ECONNRESET errors.
  retryReads: true,
  retryWrites: true,
};

let reconnectTimer = null;

const registerConnectionEvents = () => {
  const connection = mongoose.connection;

  connection.on("connected", () => console.log("MongoDB connected"));
  connection.on("reconnected", () => console.log("MongoDB reconnected"));
  connection.on("disconnected", () =>
    console.warn("MongoDB disconnected. The driver will reconnect automatically.")
  );
  connection.on("close", () => console.warn("MongoDB connection closed."));

  // Without a listener, an "error" event on the connection would be unhandled
  // and crash the process. The driver recovers on its own, so log and continue.
  connection.on("error", (error) =>
    console.warn("MongoDB connection error:", describeMongoError(error))
  );
};

const scheduleReconnect = (attempt) => {
  if (reconnectTimer) return;

  const delay = Math.min(30000, 2000 * attempt);
  console.warn(`MongoDB reconnect attempt ${attempt} in ${delay}ms`);

  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    connectToMongo(attempt + 1);
  }, delay);

  // Do not keep the process alive just for a reconnect attempt.
  if (typeof reconnectTimer.unref === "function") reconnectTimer.unref();
};

const connectToMongo = async (attempt = 1) => {
  if (!uri) {
    console.error("MONGO_URL is not configured. Check the backend .env file.");
    return;
  }

  // 1 = connected, 2 = connecting. Nothing to do in either case.
  if ([1, 2].includes(mongoose.connection.readyState)) return;

  try {
    await mongoose.connect(uri, MONGO_OPTIONS);
    // Success is logged by the connection "connected" event listener.
  } catch (error) {
    console.error("MongoDB connection failed:", describeMongoError(error));
    scheduleReconnect(attempt);
  }
};

const startServer = () => {
  registerConnectionEvents();

  // Start listening even if the database is down so /health stays reachable and
  // API calls get a clear 503 instead of a connection refused error.
  const server = app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });

  connectToMongo();

  const shutdown = (signal) => {
    console.log(`${signal} received. Shutting down.`);
    if (reconnectTimer) clearTimeout(reconnectTimer);

    server.close(async () => {
      await mongoose.disconnect().catch(() => {});
      process.exit(0);
    });

    // Never hang forever if a socket refuses to close.
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
};

startServer();
