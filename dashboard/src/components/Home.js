import React from "react";

import Dashboard from "./Dashboard";
import TopBar from "./TopBar";
import { AuthProvider, useAuth } from "./AuthContext";
import { FRONTEND_URL } from "../auth";

const SessionScreen = ({ title, message, children }) => (
  <div className="session-screen">
    <div className="session-card">
      <span className="session-card__avatar" aria-hidden="true">
        Z
      </span>
      <h1>{title}</h1>
      <p>{message}</p>
      {children}
    </div>
  </div>
);

const AuthenticatedApp = () => {
  const { user, loading, error } = useAuth();

  if (loading) {
    return (
      <SessionScreen
        title="Checking your session"
        message="Please wait while we verify your login details."
      >
        <span className="spinner" aria-hidden="true" />
      </SessionScreen>
    );
  }

  if (!user) {
    return (
      <SessionScreen
        title="Session not available"
        message={error || "Please log in to view your dashboard."}
      >
        <div className="session-actions">
          <a className="session-btn" href={`${FRONTEND_URL}/login`}>
            Log in
          </a>
          <button
            className="session-btn session-btn--ghost"
            type="button"
            onClick={() => window.location.reload()}
          >
            Try again
          </button>
        </div>
      </SessionScreen>
    );
  }

  return (
    <>
      <TopBar />
      <Dashboard />
    </>
  );
};

const Home = () => (
  <AuthProvider>
    <AuthenticatedApp />
  </AuthProvider>
);

export default Home;
