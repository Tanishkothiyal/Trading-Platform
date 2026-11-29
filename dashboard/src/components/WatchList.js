import React, { useContext, useEffect, useState } from "react";

import { Tooltip, Grow } from "@mui/material";
import {
  BarChartOutlined,
  KeyboardArrowDown,
  KeyboardArrowUp,
  MoreHoriz,
} from "@mui/icons-material";

import api, { getApiError } from "../api";
import { formatMoney, formatPercent } from "../format";
import { watchlist } from "../data/data";
import GeneralContext from "./GeneralContext";

const SYMBOLS = watchlist.map((stock) => stock.name);
const POLL_INTERVAL_MS = 15000;

const WatchList = () => {
  const [quotes, setQuotes] = useState({});
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadQuotes = async () => {
      try {
        const { data } = await api.get("/quotes", {
          params: { symbols: SYMBOLS.join(",") },
        });
        if (!active) return;

        const nextQuotes = {};
        (data?.data?.quotes || []).forEach((quote) => {
          nextQuotes[quote.symbol] = quote;
        });
        setQuotes(nextQuotes);
        setError("");
      } catch (requestError) {
        if (active) {
          setError(getApiError(requestError, "Live prices are unavailable."));
        }
      }
    };

    loadQuotes();
    const timer = window.setInterval(loadQuotes, POLL_INTERVAL_MS);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const filtered = watchlist.filter((stock) =>
    stock.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div className="watchlist-container">
      <div className="search-container">
        <input
          type="text"
          name="search"
          id="search"
          placeholder="Search eg: infy, tcs, reliance"
          className="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <span className="counts"> {filtered.length} / 50</span>
      </div>

      {error ? <p className="inline-error watchlist-error">{error}</p> : null}

      <ul className="list">
        {filtered.map((stock) => (
          <WatchListItem
            stock={stock}
            quote={quotes[stock.name]}
            key={stock.name}
          />
        ))}
      </ul>
    </div>
  );
};

export default WatchList;

const WatchListItem = ({ stock, quote }) => {
  const [showWatchlistActions, setShowWatchlistActions] = useState(false);

  const displayPrice = Number(quote?.price ?? stock.price);
  const changePercent = Number(
    quote?.changePercent ?? Number.parseFloat(stock.percent)
  );
  const isDown = changePercent < 0;

  return (
    <li
      onMouseEnter={() => setShowWatchlistActions(true)}
      onMouseLeave={() => setShowWatchlistActions(false)}
    >
      <div className="item">
        <p className={isDown ? "down" : "up"}>{stock.name}</p>
        <div className="item-info">
          <span
            className={isDown ? "down" : "up"}
            title={quote?.stale ? "Cached price" : "Delayed live price"}
          >
            {formatPercent(changePercent)}
          </span>
          {isDown ? (
            <KeyboardArrowDown className="down" />
          ) : (
            <KeyboardArrowUp className="up" />
          )}
          <span className="price" title={quote?.stale ? "Cached" : "Live"}>
            {formatMoney(displayPrice)}
          </span>
        </div>
      </div>
      {showWatchlistActions ? (
        <WatchListActions uid={stock.name} price={displayPrice} />
      ) : null}
    </li>
  );
};

const WatchListActions = ({ uid, price }) => {
  const { openOrderWindow } = useContext(GeneralContext);

  return (
    <span className="actions">
      <span>
        <Tooltip title="Buy (B)" placement="top" arrow TransitionComponent={Grow}>
          <button
            type="button"
            className="buy"
            onClick={() => openOrderWindow(uid, "BUY", price)}
          >
            Buy
          </button>
        </Tooltip>
        <Tooltip title="Sell (S)" placement="top" arrow TransitionComponent={Grow}>
          <button
            type="button"
            className="sell"
            onClick={() => openOrderWindow(uid, "SELL", price)}
          >
            Sell
          </button>
        </Tooltip>
        <Tooltip title="Analytics (A)" placement="top" arrow TransitionComponent={Grow}>
          <button type="button" className="action">
            <BarChartOutlined className="icon" />
          </button>
        </Tooltip>
        <Tooltip title="More" placement="top" arrow TransitionComponent={Grow}>
          <button type="button" className="action">
            <MoreHoriz className="icon" />
          </button>
        </Tooltip>
      </span>
    </span>
  );
};
