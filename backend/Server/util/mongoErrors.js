// MongoDB Atlas drops idle sockets after a few minutes. If the driver reuses a
// socket that Atlas has already closed, the read fails with ECONNRESET, the
// whole connection pool is cleared, and the operation surfaces as a
// MongoPoolClearedError / MongoNetworkError:
//
//   PoolClearedError: Connection pool for ...:27017 was cleared because
//   another operation failed with: "read ECONNRESET"
//
// These failures are transient. The correct response is to retry the operation
// (or ask the client to retry) instead of failing the request with a generic
// 500. This module keeps that classification in one place so the connection
// setup, the auth middleware and the global error handler agree on what
// "database temporarily unavailable" means.

const TRANSIENT_ERROR_NAMES = new Set([
  "MongoNetworkError",
  "MongoNetworkTimeoutError",
  "MongoPoolClearedError",
  "MongoServerSelectionError",
  "MongoNotConnectedError",
  "MongoTopologyClosedError",
  "MongooseServerSelectionError",
]);

const TRANSIENT_ERROR_LABELS = new Set([
  "ResetPool",
  "PoolRequestedRetry",
  "RetryableWriteError",
  "TransientTransactionError",
  "UnknownTransactionCommitResult",
]);

// Server error codes that MongoDB documents as safe to retry.
const TRANSIENT_ERROR_CODES = new Set([
  6, 7, 89, 91, 189, 262, 9001, 10107, 11600, 11602, 13435, 13436,
]);

const TRANSIENT_SYSCALLS = new Set([
  "ECONNRESET",
  "ECONNREFUSED",
  "ETIMEDOUT",
  "EPIPE",
  "EHOSTUNREACH",
  "ENETUNREACH",
  "ENOTFOUND",
  "EAI_AGAIN",
]);

// Fallback for errors that lose their name/syscall while crossing libraries.
const TRANSIENT_MESSAGE_PATTERN =
  /(connection pool .* cleared|econnreset|socket hang up|network error|server selection timed out|connection .* closed)/i;

// Retrying cannot fix a wrong password, so these must not be reported as a
// transient outage.
const PERMANENT_MESSAGE_PATTERN =
  /(authentication failed|bad auth|auth mechanism|not authorized|invalid namespace)/i;

const MAX_CAUSE_DEPTH = 6;

// Walk the error -> cause -> cause chain, stopping on cycles.
const collectErrorChain = (error) => {
  const chain = [];
  const seen = new Set();
  let current = error;

  for (let depth = 0; current && depth < MAX_CAUSE_DEPTH; depth += 1) {
    if (typeof current !== "object" || seen.has(current)) break;
    seen.add(current);
    chain.push(current);
    current = current.cause;
  }

  return chain;
};

const hasTransientLabel = (error) => {
  const labels = error && error.errorLabelSet;
  if (!labels) return false;

  const values =
    typeof labels.values === "function" ? [...labels.values()] : Array.from(labels);
  return values.some((label) => TRANSIENT_ERROR_LABELS.has(label));
};

const matchesTransientError = (error) => {
  if (TRANSIENT_ERROR_NAMES.has(error.name)) return true;
  if (hasTransientLabel(error)) return true;
  if (TRANSIENT_ERROR_CODES.has(error.code)) return true;
  if (error.syscall && TRANSIENT_SYSCALLS.has(error.syscall)) return true;
  if (typeof error.code === "string" && TRANSIENT_SYSCALLS.has(error.code)) {
    return true;
  }
  return (
    typeof error.message === "string" &&
    TRANSIENT_MESSAGE_PATTERN.test(error.message)
  );
};

const isTransientMongoError = (error) => {
  const chain = collectErrorChain(error);
  if (!chain.length) return false;

  const permanent = chain.some(
    (entry) =>
      typeof entry.message === "string" &&
      PERMANENT_MESSAGE_PATTERN.test(entry.message)
  );
  if (permanent) return false;

  return chain.some(matchesTransientError);
};

// A short single-line summary for logs. Printing the whole Mongo stack for an
// expected network blip makes the console unreadable.
const describeMongoError = (error) => {
  if (!error) return "unknown database error";

  const name = error.name || "Error";
  const message = error.message || String(error);
  const address = error.address ? ` [${error.address}]` : "";

  return `${name}: ${message}${address}`.replace(/\s+/g, " ").trim();
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Retry a read-only or idempotent database operation with exponential backoff.
// Write paths that span several documents have their own compensation logic,
// so they are intentionally not retried here.
const withMongoRetry = async (
  operation,
  { attempts = 3, baseDelayMs = 150, maxDelayMs = 2000 } = {}
) => {
  let lastError;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await operation(attempt);
    } catch (error) {
      lastError = error;

      if (!isTransientMongoError(error) || attempt === attempts) {
        throw error;
      }

      const delay = Math.min(maxDelayMs, baseDelayMs * 2 ** (attempt - 1));
      const jitter = Math.floor(Math.random() * 100);
      console.warn(
        `Transient MongoDB error (attempt ${attempt}/${attempts}), retrying in ${
          delay + jitter
        }ms: ${describeMongoError(error)}`
      );
      await sleep(delay + jitter);
    }
  }

  throw lastError;
};

module.exports = {
  isTransientMongoError,
  describeMongoError,
  withMongoRetry,
};
