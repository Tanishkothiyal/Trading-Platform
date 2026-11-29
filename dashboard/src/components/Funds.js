import React, { useContext, useEffect, useState } from "react";

import api, { getApiError } from "../api";
import {
  formatMoney,
  formatPercent,
  formatSignedMoney,
} from "../format";
import GeneralContext from "./GeneralContext";

const Funds = () => {
  const { refreshKey } = useContext(GeneralContext);
  const [funds, setFunds] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;

    const loadFunds = async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/funds");
        if (!active) return;
        setFunds(data?.data || null);
        setError("");
      } catch (requestError) {
        if (active) {
          setError(getApiError(requestError, "Could not load funds."));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadFunds();
    return () => {
      active = false;
    };
  }, [refreshKey]);

  const pnlClass = funds && funds.totalPnL >= 0 ? "profit" : "loss";

  return (
    <>
      <div className="funds">
        <p>Paper-trading wallet. No real money is involved.</p>
        <button
          type="button"
          className="btn btn-green"
          onClick={() => setNotice("Add funds is not enabled in paper trading.")}
        >
          Add funds
        </button>
        <button
          type="button"
          className="btn btn-blue"
          onClick={() => setNotice("Withdraw is not enabled in paper trading.")}
        >
          Withdraw
        </button>
      </div>

      {notice ? <p className="inline-success">{notice}</p> : null}
      {loading ? <p className="muted">Loading funds...</p> : null}
      {error ? <p className="inline-error">{error}</p> : null}

      {funds ? (
        <div className="row">
          <div className="col">
            <span>
              <p>Equity</p>
            </span>

            <div className="table">
              <div className="data">
                <p>Available cash</p>
                <p className="imp colored">₹{formatMoney(funds.balance)}</p>
              </div>
              <div className="data">
                <p>Invested value</p>
                <p className="imp">₹{formatMoney(funds.invested)}</p>
              </div>
              <div className="data">
                <p>Current holdings value</p>
                <p className="imp">₹{formatMoney(funds.currentValue)}</p>
              </div>
              <hr />
              <div className="data">
                <p>Total portfolio value</p>
                <p className="imp">₹{formatMoney(funds.totalPortfolioValue)}</p>
              </div>
              <div className="data">
                <p>Total P&L</p>
                <p className={`imp ${pnlClass}`}>
                  {formatSignedMoney(funds.totalPnL)} (
                  {formatPercent(funds.totalPnLPercent)})
                </p>
              </div>
              <div className="data">
                <p>Holdings</p>
                <p>{funds.holdingsCount}</p>
              </div>
            </div>
          </div>

          <div className="col">
            <div className="commodity">
              <p>You don't have a commodity account</p>
              <button
                type="button"
                className="btn btn-blue"
                onClick={() =>
                  setNotice("Commodity accounts are not part of this demo.")
                }
              >
                Open Account
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
};

export default Funds;
