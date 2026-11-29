import React, { useContext, useEffect, useState } from "react";

import api, { getApiError } from "../api";
import { formatMoney, formatPercent, formatSignedMoney } from "../format";
import GeneralContext from "./GeneralContext";
import { VerticalGraph } from "./VerticalGraph";

const EMPTY_TOTALS = {
  investment: 0,
  currentValue: 0,
  pnl: 0,
  pnlPercent: 0,
  dayChange: 0,
};

const Holdings = () => {
  const { refreshKey } = useContext(GeneralContext);
  const [holdings, setHoldings] = useState([]);
  const [totals, setTotals] = useState(EMPTY_TOTALS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadHoldings = async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/holdings");
        if (!active) return;
        setHoldings(data?.data?.holdings || []);
        setTotals(data?.data?.totals || EMPTY_TOTALS);
        setError("");
      } catch (requestError) {
        if (active) {
          setError(getApiError(requestError, "Could not load holdings."));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadHoldings();
    return () => {
      active = false;
    };
  }, [refreshKey]);

  const chartData = {
    labels: holdings.map((stock) => stock.symbol),
    datasets: [
      {
        label: "P&L (₹)",
        data: holdings.map((stock) => stock.pnl),
        backgroundColor: holdings.map((stock) =>
          stock.pnl >= 0
            ? "rgba(72, 194, 55, 0.6)"
            : "rgba(250, 118, 78, 0.6)"
        ),
      },
    ],
  };

  return (
    <>
      <h3 className="title">Holdings ({holdings.length})</h3>

      {loading ? <p className="muted">Loading holdings...</p> : null}
      {error ? <p className="inline-error">{error}</p> : null}

      {!loading && !error && holdings.length === 0 ? (
        <div className="empty-state">
          <p>You do not own any stocks yet.</p>
          <p className="muted">Use the Buy button in the watchlist to start.</p>
        </div>
      ) : null}

      {holdings.length > 0 ? (
        <div className="order-table">
          <table>
            <thead>
              <tr>
                <th>Instrument</th>
                <th>Qty.</th>
                <th>Avg. cost</th>
                <th>LTP</th>
                <th>Cur. val</th>
                <th>P&L</th>
                <th>P&L %</th>
                <th>Day chg.</th>
              </tr>
            </thead>
            <tbody>
              {holdings.map((stock) => {
                const profClass = stock.pnl >= 0 ? "profit" : "loss";
                const dayClass =
                  stock.dayChangePercent >= 0 ? "profit" : "loss";

                return (
                  <tr key={stock._id || stock.symbol}>
                    <td>{stock.symbol}</td>
                    <td>{stock.qty}</td>
                    <td>{formatMoney(stock.avg)}</td>
                    <td>{formatMoney(stock.currentPrice)}</td>
                    <td>{formatMoney(stock.currentValue)}</td>
                    <td className={profClass}>
                      {formatSignedMoney(stock.pnl)}
                    </td>
                    <td className={profClass}>
                      {formatPercent(stock.pnlPercent)}
                    </td>
                    <td className={dayClass}>
                      {formatPercent(stock.dayChangePercent)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}

      <div className="row">
        <div className="col">
          <h5>₹{formatMoney(totals.investment)}</h5>
          <p>Total investment</p>
        </div>
        <div className="col">
          <h5>₹{formatMoney(totals.currentValue)}</h5>
          <p>Current value</p>
        </div>
        <div className="col">
          <h5 className={totals.pnl >= 0 ? "profit" : "loss"}>
            {formatSignedMoney(totals.pnl)} ({formatPercent(totals.pnlPercent)})
          </h5>
          <p>P&L</p>
        </div>
      </div>

      {holdings.length > 0 ? (
        <VerticalGraph data={chartData} title="P&L by stock" />
      ) : null}
    </>
  );
};

export default Holdings;
