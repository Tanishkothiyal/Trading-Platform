// Shared auth helpers for the trading dashboard.
const API_BASE_URL = (
  process.env.REACT_APP_API_URL || "http://localhost:3002"
).replace(/\/$/, "");

// The marketing site owns the login/signup pages.
const FRONTEND_URL = (
  process.env.REACT_APP_FRONTEND_URL || "http://localhost:3000"
).replace(/\/+$/, "");

const getInitials = (username = "") => {
  const name = String(username || "").trim();
  if (!name) return "ZU";
  const parts = name.split(/[\s._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
};

// A full-page redirect is required because the login page lives on another origin.
const redirectToLogin = () => {
  if (typeof window !== "undefined" && window.location) {
    window.location.replace(`${FRONTEND_URL}/login`);
  }
};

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

export { API_BASE_URL, FRONTEND_URL, getInitials, redirectToLogin, formatDate };
