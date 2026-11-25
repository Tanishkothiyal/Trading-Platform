import React from "react";
import { Link } from "react-router-dom";

const FEATURES = [
  "Zero brokerage on equity delivery",
  "One platform for stocks, funds & more",
  "Simple, transparent pricing",
];

const CHART_BARS = [34, 48, 40, 62, 52, 74, 66, 88];

function AuthShell({ mode, title, subtitle, children, switchPrompt }) {
  const isSignup = mode === "signup";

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

        <section className="auth-card" aria-label={isSignup ? "Create your account" : "Log in to your account"}>
          <aside className="auth-aside">
            <div className="auth-aside__content">
              <span className="auth-badge">
                <i className="fa fa-shield" aria-hidden="true" />
                Invest with confidence
              </span>
              <h2>Everything you need to invest, in one place.</h2>
              <p>
                Open your account in minutes and explore stocks, derivatives,
                mutual funds and more.
              </p>
              <ul className="auth-features">
                {FEATURES.map((feature) => (
                  <li key={feature}>
                    <i className="fa fa-check-circle" aria-hidden="true" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="auth-chart" aria-hidden="true">
              {CHART_BARS.map((height, index) => (
                <span key={index} style={{ height: `${height}%` }} />
              ))}
            </div>
          </aside>

          <div className="auth-main">
            <div className="auth-heading">
              <span className="auth-kicker">{isSignup ? "GET STARTED" : "WELCOME BACK"}</span>
              <h1>{title}</h1>
              <p>{subtitle}</p>
            </div>

            {children}

            <div className="auth-switch">{switchPrompt}</div>
          </div>
        </section>

        <p className="auth-security">
          <i className="fa fa-lock" aria-hidden="true" />
          Your details are encrypted and kept secure
        </p>
      </div>
    </main>
  );
}

export default AuthShell;
