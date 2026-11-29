const {
  isTransientMongoError,
  describeMongoError,
  withMongoRetry,
} = require("../Server/util/mongoErrors");

// Mirrors the error printed by the driver when Atlas closes an idle socket:
// PoolClearedError -> MongoNetworkError -> ECONNRESET.
const poolClearedError = () => {
  const reset = new Error("read ECONNRESET");
  reset.code = "ECONNRESET";
  reset.errno = -4077;
  reset.syscall = "read";

  const network = new Error("read ECONNRESET");
  network.name = "MongoNetworkError";
  network.cause = reset;

  const pool = new Error(
    'Connection pool for ac-bxqcljj-shard-00-01.jq5fw67.mongodb.net:27017 was cleared because another operation failed with: "read ECONNRESET"'
  );
  pool.name = "MongoPoolClearedError";
  pool.errorLabelSet = new Set(["PoolRequestedRetry"]);
  pool.address = "ac-bxqcljj-shard-00-01.jq5fw67.mongodb.net:27017";
  pool.cause = network;

  return pool;
};

describe("isTransientMongoError", () => {
  test("recognises a cleared pool caused by ECONNRESET", () => {
    expect(isTransientMongoError(poolClearedError())).toBe(true);
  });

  test("recognises retryable error labels", () => {
    const error = new Error("write conflict");
    error.name = "MongoWriteConcernError";
    error.errorLabelSet = new Set(["RetryableWriteError"]);
    expect(isTransientMongoError(error)).toBe(true);
  });

  test("does not treat duplicate keys as transient", () => {
    const error = new Error("E11000 duplicate key error");
    error.name = "MongoServerError";
    error.code = 11000;
    expect(isTransientMongoError(error)).toBe(false);
  });

  test("does not treat an authentication failure as transient", () => {
    const error = new Error("bad auth : Authentication failed.");
    error.name = "MongoServerSelectionError";
    expect(isTransientMongoError(error)).toBe(false);
  });

  test("ignores non-database errors such as an invalid JWT", () => {
    const error = new Error("invalid signature");
    error.name = "JsonWebTokenError";
    expect(isTransientMongoError(error)).toBe(false);
  });

  test("handles a missing error", () => {
    expect(isTransientMongoError(null)).toBe(false);
    expect(isTransientMongoError(undefined)).toBe(false);
  });
});

describe("describeMongoError", () => {
  test("produces a single-line summary", () => {
    const summary = describeMongoError(poolClearedError());
    expect(summary).toContain("MongoPoolClearedError");
    expect(summary).toContain("ac-bxqcljj-shard-00-01");
    expect(summary).not.toContain("\n");
  });
});

describe("withMongoRetry", () => {
  const transient = () => {
    const error = new Error("read ECONNRESET");
    error.name = "MongoNetworkError";
    error.code = "ECONNRESET";
    return error;
  };

  test("retries a transient failure and returns the eventual result", async () => {
    let calls = 0;
    const result = await withMongoRetry(
      async () => {
        calls += 1;
        if (calls < 3) throw transient();
        return "done";
      },
      { attempts: 3, baseDelayMs: 1 }
    );

    expect(result).toBe("done");
    expect(calls).toBe(3);
  });

  test("rethrows a non-transient failure without retrying", async () => {
    let calls = 0;
    const permanent = new Error("E11000 duplicate key error");
    permanent.name = "MongoServerError";
    permanent.code = 11000;

    await expect(
      withMongoRetry(
        async () => {
          calls += 1;
          throw permanent;
        },
        { attempts: 3, baseDelayMs: 1 }
      )
    ).rejects.toThrow("duplicate key");

    expect(calls).toBe(1);
  });

  test("gives up after the configured attempts", async () => {
    let calls = 0;

    await expect(
      withMongoRetry(
        async () => {
          calls += 1;
          throw transient();
        },
        { attempts: 2, baseDelayMs: 1 }
      )
    ).rejects.toThrow("ECONNRESET");

    expect(calls).toBe(2);
  });
});
