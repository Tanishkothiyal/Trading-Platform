import React, { useContext, useEffect, useState } from "react";

import api, { getApiError } from "../api";
import {
  formatMoney,
  formatPercent,
  formatSignedMoney,
} from "../format";
import { useAuth } from "./AuthContext";
import { DoughnutChart } from "./DoughnoutChart";
import GeneralContext from "./GeneralContext";
import { VerticalGraph } from "./VerticalGraph";

const COLORS = [
  "rgba(65, 132, 243, 0.7)",
  "rgba(72, 194, 55, 0.7)",
  "rgba(255, 167, 38, 0.7)",
  "rgba(171, 71, 188, 0.7)",
  "rgba(0, 172, 193, 0.7)",
  "rgba(255, 99, 132, 0.7)",
  "rgba(255, 206, 86, 0.7)",
  "rgba(153, 102, 255, 0.7)",
  "rgba(255, 159, 64, 0.7)",
];

const Summary = () => {
  const { user } = useAuth();
  const { refreshKey } = useContext(GeneralContext);
  const [summary, setSummary] = useState(null);
  const [holdings, setHoldings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadSummary = async () => {
      setLoading(true);
      try {
        const [summaryResponse, holdingsResponse] = await Promise.all([
          api.get("/portfolio/summary"),
          api.get("/holdings"),
        ]);
        if (!active) return;
        setSummary(summaryResponse.data?.data || null);
        setHoldings(holdingsResponse.data?.data?.holdings || []);
        setError("");
      } catch (requestError) {
        if (active) {
          setError(getApiError(requestError, "Could not load your summary."));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadSummary();
    return () => {
      active = false;
    };
  }, [refreshKey]);

  const allocation = summary?.allocation || [];
  const allocationData = {
    labels: allocation.map((item) => item.symbol),
    datasets: [
      {
        label: "Allocation",
        data: allocation.map((item) => item.value),
        backgroundColor: allocation.map(
          (_, index) => COLORS[index % COLORS.length]
        ),
        borderColor: "#fff",
        borderWidth: 2,
      },
    ],
  };

  const pnlData = {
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

  const pnlClass = summary && summary.totalPnL >= 0 ? "profit" : "loss";
  const dayClass = summary && summary.dayPnL >= 0 ? "profit" : "loss";

  return (
    <>
      <div className="username">
        <h6>Hi, {user?.username || "User"}!</h6>
        {user?.email ? <p className="user-email">{user.email}</p> : null}
        <hr className="divider" />
      </div>

      {loading ? <p className="muted">Loading portfolio...</p> : null}
      {error ? <p className="inline-error">{error}</p> : null}

      {summary ? (
        <>
          <div className="section">
            <span>
              <p>Equity</p>
            </span>

            <div className="data">
              <div className="first">
                <h3>₹{formatMoney(summary.balance)}</h3>
                <p>Cash available</p>
              </div>
              <hr />

              <div className="second">
                <p>
                  Invested <span>₹{formatMoney(summary.totalInvested)}</span>
                </p>
                <p>
                  Portfolio value{" "}
                  <span>₹{formatMoney(summary.totalPortfolioValue)}</span>
                </p>
              </div>
            </div>
            <hr className="divider" />
          </div>

          <div className="section">
            <span>
              <p>Holdings ({summary.holdingsCount})</p>
            </span>

            <div className="data">
              <div className="first">
                <h3 className={pnlClass}>
                  {formatSignedMoney(summary.totalPnL)}{" "}
                  <small>{formatPercent(summary.totalPnLPercent)}</small>
                </h3>
                <p>Total P&L</p>
              </div>
              <hr />

              <div className="second">
                <p>
                  Current value <span>₹{formatMoney(summary.currentValue)}</span>
                </p>
                <p>
                  Investment{" "}
                  <span>₹{formatMoney(summary.totalInvested)}</span>
                </p>
                <p className={dayClass}>
                  Day P&L{" "}
                  <span>
                    {formatSignedMoney(summary.dayPnL)} (
                    {formatPercent(summary.dayPnLPercent)})
                  </span>
                </p>
              </div>
            </div>
            <hr className="divider" />
          </div>

          <div className="summary-chart-grid">
            <div className="chart-card">
              <h4>Allocation</h4>
              {allocation.length ? (
                <DoughnutChart data={allocationData} />
              ) : (
                <p className="muted">Buy a stock to see your allocation.</p>
              )}
            </div>
            <div className="chart-card">
              <h4>P&L by stock</h4>
              {holdings.length ? (
                <VerticalGraph data={pnlData} title="P&L by stock" />
              ) : (
                <p className="muted">No holdings to chart yet.</p>
              )}
            </div>
          </div>
        </>
      ) : null}
    </>
  );
};

export default Summary;
