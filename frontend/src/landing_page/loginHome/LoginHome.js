import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

import "../auth/Auth.css";
import { API_BASE_URL, getErrorMessage, redirectToDashboard } from "../auth/authUtils";

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const LoginHome = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let active = true;

    const verifySession = async () => {
      try {
        // The token lives in an httpOnly cookie, so the server has to confirm it.
        const { data } = await axios.get(`${API_BASE_URL}/me`, {
          withCredentials: true,
          timeout: 15000,
        });

        if (!active) return;
        if (!data?.success || !data.user) {
          throw new Error("Not authenticated");
        }
        setUser(data.user);
      } catch (error) {
        if (!active) return;
        toast.info("Please log in to view your account.");
        navigate("/login", { replace: true });
      } finally {
        if (active) setChecking(false);
      }
    };

    verifySession();
    return () => {
      active = false;
    };
  }, [navigate]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await axios.post(
        `${API_BASE_URL}/logout`,
        {},
        { withCredentials: true, timeout: 15000 }
      );
      toast.success("You have been logged out.");
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to log out. Please try again."));
    } finally {
      setLoggingOut(false);
      navigate("/login", { replace: true });
    }
  };

  const initial = user?.username ? user.username.charAt(0).toUpperCase() : "Z";

  return (
    <main className="auth-page">
      <div className="auth-container">
        <header className="auth-brand">
          <Link to="/" className="auth-brand__logo" aria-label="Zerodha home">
            <img src="images/logo.svg" alt="Zerodha" />
          </Link>
          <Link to="/" className="auth-back">
            <i className="fa fa-arrow-left" aria-hidden="true" />
            <span>Back to home</span>
          </Link>
        </header>

        <section className="account-card">
          {checking ? (
            <p className="account-loading">Checking your session...</p>
          ) : (
            <>
              <div className="account-avatar" aria-hidden="true">
                {initial}
              </div>
              <h1>Welcome, {user?.username || "investor"}!</h1>
              <p>You are successfully signed in to your Zerodha account.</p>

              <dl className="account-details">
                <div className="account-details__row">
                  <dt>Username</dt>
                  <dd>{user?.username || "—"}</dd>
                </div>
                <div className="account-details__row">
                  <dt>Email address</dt>
                  <dd>{user?.email || "—"}</dd>
                </div>
                <div className="account-details__row">
                  <dt>Member since</dt>
                  <dd>{formatDate(user?.createdAt)}</dd>
                </div>
              </dl>

              <div className="account-actions">
                <button
                  className="auth-submit"
                  type="button"
                  onClick={() => redirectToDashboard()}
                >
                  <i className="fa fa-line-chart" aria-hidden="true" />
                  Open dashboard
                </button>
                <Link className="auth-submit auth-submit--ghost" to="/">
                  Continue to website
                </Link>
                <button
                  className="auth-submit auth-submit--ghost"
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                >
                  {loggingOut ? (
                    <>
                      <span className="spinner" aria-hidden="true" />
                      Logging out...
                    </>
                  ) : (
                    <>
                      <i className="fa fa-sign-out" aria-hidden="true" />
                      Log out
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </section>

        <p className="auth-security">
          <i className="fa fa-lock" aria-hidden="true" />
          Your details are encrypted and kept secure
        </p>
      </div>
    </main>
  );
};

export default LoginHome;
