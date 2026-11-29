import React, { useContext, useEffect, useState } from "react";

import api, { getApiError } from "../api";
import { formatMoney } from "../format";
import GeneralContext from "./GeneralContext";

import "./OrderActionWindow.css";

const OrderActionWindow = ({ symbol, mode, price }) => {
  const { closeOrderWindow, refreshPortfolio } = useContext(GeneralContext);
  const [qty, setQty] = useState(1);
  const [livePrice, setLivePrice] = useState(Number(price) || 0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // The watchlist already has a price. If this window was opened from
  // somewhere else, ask the quote endpoint once.
  useEffect(() => {
    if (livePrice > 0) return undefined;

    let active = true;
    const loadQuote = async () => {
      try {
        const { data } = await api.get("/quotes", {
          params: { symbols: symbol },
        });
        const quote = data?.data?.quotes?.[0];
        if (active && quote) setLivePrice(quote.price);
      } catch (requestError) {
        if (active) setError(getApiError(requestError, "Could not load price."));
      }
    };

    loadQuote();
    return () => {
      active = false;
    };
  }, [symbol, livePrice]);

  const handleSubmit = async () => {
    const quantity = Number(qty);

    if (!Number.isInteger(quantity) || quantity <= 0) {
      setError("Quantity must be a positive whole number.");
      return;
    }

    setSubmitting(true);
    setError("");
    setMessage("");

    try {
      // Price is deliberately not sent. The server gets the execution price
      // from the price service, so the client cannot choose it.
      const { data } = await api.post("/orders", {
        symbol,
        qty: quantity,
        mode,
        orderType: "MARKET",
      });

      setMessage(data?.message || `${mode} order executed.`);
      refreshPortfolio();
      window.setTimeout(closeOrderWindow, 900);
    } catch (requestError) {
      setError(
        getApiError(requestError, `${mode} order could not be placed.`)
      );
    } finally {
      setSubmitting(false);
    }
  };

  const estimatedValue = Number(qty) * livePrice;

  return (
    <div className="container" id="order-window" draggable="true">
      <div className={`header${mode === "SELL" ? " sell-header" : ""}`}>
        <h3>
          {mode} {symbol}
        </h3>
        <span className="market-options">Market order</span>
      </div>

      <div className="regular-order">
        <div className="inputs">
          <fieldset>
            <legend>Qty.</legend>
            <input
              type="number"
              name="qty"
              id="qty"
              min="1"
              step="1"
              onChange={(event) => setQty(event.target.value)}
              value={qty}
            />
          </fieldset>
          <fieldset>
            <legend>Price (server)</legend>
            <input
              type="number"
              name="price"
              id="price"
              step="0.05"
              value={livePrice || 0}
              disabled
            />
          </fieldset>
        </div>

        <p className="muted">
          Estimated value: ₹{formatMoney(estimatedValue)}. The execution price
          is decided by the server from delayed NSE quotes.
        </p>

        {error ? <p className="inline-error">{error}</p> : null}
        {message ? <p className="inline-success">{message}</p> : null}
      </div>

      <div className="buttons">
        <span>Paper trading</span>
        <div>
          <button
            type="button"
            className="btn btn-blue"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? "Placing..." : mode}
          </button>
          <button
            type="button"
            className="btn btn-grey"
            onClick={closeOrderWindow}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderActionWindow;
