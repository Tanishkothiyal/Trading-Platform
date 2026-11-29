// Live (delayed) NSE quotes with a short in-memory cache.
//
// Yahoo Finance is free but unofficial, so every failure path falls back to the
// last cached price and then to a static demo price. The API therefore keeps
// working even when the upstream provider is down or rate-limiting us.

let yahooFinanceClient = null;

const getYahooClient = () => {
  if (!yahooFinanceClient) {
    // yahoo-finance2 v4 exports a class as its default export.
    const YahooFinance = require("yahoo-finance2").default;
    yahooFinanceClient = new YahooFinance({
      suppressNotices: ["yahooSurvey"],
    });
  }
  return yahooFinanceClient;
};

const CACHE_TTL_MS = Number(process.env.PRICE_CACHE_TTL_MS) || 20000;
const FALLBACK_CACHE_TTL_MS = Math.min(CACHE_TTL_MS, 5000);
const REQUEST_TIMEOUT_MS =
  Number(process.env.PRICE_REQUEST_TIMEOUT_MS) || 10000;
const cache = new Map();
const pending = new Map();

// Do not let a hung upstream request block the API forever.
const withTimeout = (promise, ms) => {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error("Quote request timed out.")), ms);
  });

  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
};

const FALLBACK_PRICES = {
  INFY: 1555.45,
  ONGC: 116.8,
  TCS: 3194.8,
  KPITTECH: 266.45,
  QUICKHEAL: 308.55,
  WIPRO: 577.75,
  "M&M": 779.8,
  RELIANCE: 2112.4,
  HUL: 512.4,
  BHARTIARTL: 541.15,
  HDFCBANK: 1522.35,
  HINDUNILVR: 2417.4,
  ITC: 207.9,
  SBIN: 430.2,
  SGBMAY29: 4719.0,
  TATAPOWER: 124.15,
};

const YAHOO_SYMBOLS = {
  HUL: "HINDUNILVR.NS",
  "M&M": "M&M.NS",
};

const round2 = (value) => Math.round((Number(value) + Number.EPSILON) * 100) / 100;

const cleanSymbol = (symbol) => String(symbol || "").trim().toUpperCase();

const toYahooSymbol = (symbol) => {
  const clean = cleanSymbol(symbol);
  if (clean.endsWith(".NS") || clean.endsWith(".BO")) return clean;
  return YAHOO_SYMBOLS[clean] || `${clean}.NS`;
};

const toDisplaySymbol = (symbol) => cleanSymbol(symbol).replace(/\.(NS|BO)$/, "");

const normalizeQuote = (symbol, rawQuote) => {
  const price = Number(rawQuote && rawQuote.regularMarketPrice);
  if (!Number.isFinite(price) || price <= 0) {
    throw new Error(`No usable quote for ${symbol}`);
  }

  const previousClose =
    Number(rawQuote.regularMarketPreviousClose) ||
    Number(rawQuote.previousClose) ||
    price;

  const change = Number.isFinite(Number(rawQuote.regularMarketChange))
    ? Number(rawQuote.regularMarketChange)
    : price - previousClose;

  const changePercent = Number.isFinite(
    Number(rawQuote.regularMarketChangePercent)
  )
    ? Number(rawQuote.regularMarketChangePercent)
    : previousClose
    ? (change / previousClose) * 100
    : 0;

  return {
    symbol: toDisplaySymbol(symbol),
    yahooSymbol: toYahooSymbol(symbol),
    price: round2(price),
    change: round2(change),
    changePercent: round2(changePercent),
    previousClose: round2(previousClose),
    currency: rawQuote.currency || "INR",
    stale: false,
    updatedAt: new Date().toISOString(),
  };
};

const fallbackQuote = (symbol, stale = true) => {
  const display = toDisplaySymbol(symbol);
  const price = FALLBACK_PRICES[display] || FALLBACK_PRICES[cleanSymbol(symbol)] || 100;
  return {
    symbol: display,
    yahooSymbol: toYahooSymbol(symbol),
    price: round2(price),
    change: 0,
    changePercent: 0,
    previousClose: round2(price),
    currency: "INR",
    stale,
    updatedAt: new Date().toISOString(),
  };
};

const readCache = (symbol) => cache.get(toDisplaySymbol(symbol));

const writeCache = (symbol, quote, ttl = CACHE_TTL_MS) => {
  cache.set(toDisplaySymbol(symbol), {
    quote,
    expiresAt: Date.now() + ttl,
  });
};

const getQuote = async (symbol) => {
  const display = toDisplaySymbol(symbol);
  const cached = readCache(display);

  if (cached && cached.expiresAt > Date.now()) {
    return cached.quote;
  }

  // If several requests ask for the same symbol at once, share one upstream
  // call instead of hammering Yahoo.
  if (pending.has(display)) {
    return pending.get(display);
  }

  const request = (async () => {
    try {
      const rawQuote = await withTimeout(
        getYahooClient().quote(toYahooSymbol(display)),
        REQUEST_TIMEOUT_MS
      );
      const quote = normalizeQuote(display, rawQuote);
      writeCache(display, quote);
      return quote;
    } catch (error) {
      if (cached) {
        const staleQuote = { ...cached.quote, stale: true };
        writeCache(display, staleQuote, FALLBACK_CACHE_TTL_MS);
        return staleQuote;
      }

      const quote = fallbackQuote(display, true);
      writeCache(display, quote, FALLBACK_CACHE_TTL_MS);
      return quote;
    } finally {
      pending.delete(display);
    }
  })();

  pending.set(display, request);
  return request;
};

const getQuotes = async (symbols = []) => {
  const uniqueSymbols = [...new Set(symbols.map(cleanSymbol).filter(Boolean))];
  return Promise.all(uniqueSymbols.map((symbol) => getQuote(symbol)));
};

const clearPriceCache = () => cache.clear();

module.exports = {
  getQuote,
  getQuotes,
  clearPriceCache,
  toYahooSymbol,
  FALLBACK_PRICES,
};
