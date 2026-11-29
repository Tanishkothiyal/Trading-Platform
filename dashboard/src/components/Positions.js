import React, { useContext, useEffect, useState } from "react";

import api, { getApiError } from "../api";
import {
  formatMoney,
  formatPercent,
  formatSignedMoney,
} from "../format";
import GeneralContext from "./GeneralContext";

const Positions = () => {
  const { refreshKey } = useContext(GeneralContext);
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadPositions = async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/positions");
        if (!active) return;
        setPositions(data?.data?.positions || []);
        setError("");
      } catch (requestError) {
        if (active) {
          setError(getApiError(requestError, "Could not load positions."));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadPositions();
    return () => {
      active = false;
    };
  }, [refreshKey]);

  return (
    <>
      <h3 className="title">Positions ({positions.length})</h3>

      {loading ? <p className="muted">Loading positions...</p> : null}
      {error ? <p className="inline-error">{error}</p> : null}

      {!loading && !error && positions.length === 0 ? (
        <div className="empty-state">
          <p>No open positions.</p>
          <p className="muted">
            This demo focuses on delivery holdings, so positions stay empty.
          </p>
        </div>
      ) : null}

      {positions.length > 0 ? (
        <div className="order-table">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Instrument</th>
                <th>Qty.</th>
                <th>Avg.</th>
                <th>LTP</th>
                <th>P&L</th>
                <th>Chg.</th>
              </tr>
            </thead>
            <tbody>
              {positions.map((stock) => {
                const price = Number(stock.price) || 0;
                const avg = Number(stock.avg) || 0;
                const qty = Number(stock.qty) || 0;
                const pnl = (price - avg) * qty;
                const profClass = pnl >= 0 ? "profit" : "loss";
                const net =
                  typeof stock.net === "string"
                    ? Number.parseFloat(stock.net)
                    : Number(stock.net);

                return (
                  <tr key={stock._id || `${stock.product}-${stock.name}`}>
                    <td>{stock.product}</td>
                    <td>{stock.symbol || stock.name}</td>
                    <td>{qty}</td>
                    <td>{formatMoney(avg)}</td>
                    <td>{formatMoney(price)}</td>
                    <td className={profClass}>{formatSignedMoney(pnl)}</td>
                    <td className={profClass}>{formatPercent(net)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}
    </>
  );
};

export default Positions;
