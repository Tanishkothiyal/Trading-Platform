import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import api, { getApiError } from "../api";
import {
  formatDateTime,
  formatMoney,
  formatSignedMoney,
} from "../format";
import GeneralContext from "./GeneralContext";

const Orders = () => {
  const { refreshKey } = useContext(GeneralContext);
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadOrders = async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/orders", {
          params: { page, limit: 20 },
        });
        if (!active) return;
        setOrders(data?.data?.orders || []);
        setPagination(
          data?.data?.pagination || {
            page,
            limit: 20,
            total: 0,
            totalPages: 0,
          }
        );
        setError("");
      } catch (requestError) {
        if (active) {
          setError(getApiError(requestError, "Could not load orders."));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadOrders();
    return () => {
      active = false;
    };
  }, [page, refreshKey]);

  return (
    <>
      <h3 className="title">Orders ({pagination.total})</h3>

      {loading ? <p className="muted">Loading orders...</p> : null}
      {error ? <p className="inline-error">{error}</p> : null}

      {!loading && !error && orders.length === 0 ? (
        <div className="orders">
          <div className="no-orders">
            <p>You haven't placed any orders yet.</p>
            <Link to={"/"} className="btn btn-blue">
              Get started
            </Link>
          </div>
        </div>
      ) : null}

      {orders.length > 0 ? (
        <>
          <div className="order-table">
            <table>
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Instrument</th>
                  <th>Type</th>
                  <th>Qty.</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Realized P&L</th>
                  <th>Note</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const isExecuted = order.status === "EXECUTED";
                  const realized =
                    order.mode === "SELL" && isExecuted
                      ? order.realizedPnL
                      : null;

                  return (
                    <tr key={order._id}>
                      <td>{formatDateTime(order.createdAt)}</td>
                      <td>{order.symbol}</td>
                      <td
                        className={
                          order.mode === "BUY" ? "buy-text" : "sell-text"
                        }
                      >
                        {order.mode}
                      </td>
                      <td>{order.qty}</td>
                      <td>{formatMoney(order.price)}</td>
                      <td
                        className={
                          isExecuted ? "status-executed" : "status-rejected"
                        }
                      >
                        {order.status}
                      </td>
                      <td
                        className={
                          realized === null
                            ? ""
                            : realized >= 0
                            ? "profit"
                            : "loss"
                        }
                      >
                        {realized === null
                          ? "—"
                          : formatSignedMoney(realized)}
                      </td>
                      <td>{order.reason || "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="pagination">
            <button
              type="button"
              className="btn btn-grey"
              disabled={page <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              Previous
            </button>
            <span className="muted">
              Page {pagination.page} of {Math.max(1, pagination.totalPages)}
            </span>
            <button
              type="button"
              className="btn btn-grey"
              disabled={page >= Math.max(1, pagination.totalPages)}
              onClick={() => setPage((current) => current + 1)}
            >
              Next
            </button>
          </div>
        </>
      ) : null}
    </>
  );
};

export default Orders;
