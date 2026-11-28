// Shared configuration and validation for the login/signup pages.
const API_BASE_URL = (process.env.REACT_APP_API_URL || "http://localhost:3002").replace(/\/$/, "");

// The trading dashboard is a separate app. Point this at its URL in production.
const DASHBOARD_URL = (
  process.env.REACT_APP_DASHBOARD_URL || "http://localhost:3001"
).replace(/\/+$/, "");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const USERNAME_PATTERN = /^[A-Za-z0-9._-]{3,30}$/;
const MIN_PASSWORD_LENGTH = 8;

const normalizeEmail = (email) => String(email || "").trim().toLowerCase();

const getEmailError = (email) => {
  const value = normalizeEmail(email);
  if (!value) return "Email address is required.";
  if (!EMAIL_PATTERN.test(value)) return "Enter a valid email address (e.g. you@example.com).";
  return "";
};

const getUsernameError = (username) => {
  const value = String(username || "").trim();
  if (!value) return "Username is required.";
  if (!USERNAME_PATTERN.test(value)) {
    return "Use 3-30 characters: letters, numbers, dots, dashes or underscores.";
  }
  return "";
};

const getPasswordError = (password, { requireStrength = false } = {}) => {
  if (!password) return "Password is required.";
  if (requireStrength) {
    if (String(password).length < MIN_PASSWORD_LENGTH) {
      return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
    }
    if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      return "Password must include at least one letter and one number.";
    }
  }
  return "";
};

const validateLogin = (values = {}) => {
  const errors = {};
  const email = getEmailError(values.email);
  const password = getPasswordError(values.password);

  if (email) errors.email = email;
  if (password) errors.password = password;
  return errors;
};

const validateSignup = (values = {}) => {
  const errors = {};
  const username = getUsernameError(values.username);
  const email = getEmailError(values.email);
  const password = getPasswordError(values.password, { requireStrength: true });

  const confirmPassword = values.confirmPassword;
  let confirmError = "";
  if (!confirmPassword) confirmError = "Please confirm your password.";
  else if (confirmPassword !== values.password) confirmError = "Passwords do not match.";

  if (username) errors.username = username;
  if (email) errors.email = email;
  if (password) errors.password = password;
  if (confirmError) errors.confirmPassword = confirmError;
  return errors;
};

const getDashboardUrl = (path = "/") => {
  const suffix = String(path || "/")
    .trim()
    .replace(/^\/+/, "");

  return suffix ? `${DASHBOARD_URL}/${suffix}` : DASHBOARD_URL;
};

// Use a full-page redirect because the dashboard lives on a different origin.
const redirectToDashboard = (path = "/") => {
  const target = getDashboardUrl(path);
  if (typeof window !== "undefined" && window.location) {
    window.location.replace(target);
  }
};

const getPasswordStrength = (password) => {
  if (!password) return { score: 0, label: "", tone: "" };

  let score = 0;
  if (String(password).length >= MIN_PASSWORD_LENGTH) score += 1;
  if (String(password).length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1;

  // A short but mixed password should still read as "weak", not "empty".
  score = Math.max(1, Math.min(4, score));
  const labels = ["", "Weak", "Fair", "Good", "Strong"];
  return { score, label: labels[score], tone: labels[score].toLowerCase() };
};

const getErrorMessage = (
  error,
  fallback = "Something went wrong. Please try again."
) => {
  const response = error && error.response;
  const message = response && response.data && response.data.message;

  if (message) {
    return Array.isArray(message) ? message.join(" ") : String(message);
  }
  if (!response) {
    if (error && error.code === "ECONNABORTED") {
      return "The server took too long to respond. Please try again.";
    }
    return "Unable to connect to the server. Check your connection and try again.";
  }
  if (response.status === 401) return "Invalid email or password. Please try again.";
  if (response.status === 409) return "That account already exists. Try logging in instead.";
  return fallback;
};

export {
  API_BASE_URL,
  DASHBOARD_URL,
  EMAIL_PATTERN,
  USERNAME_PATTERN,
  MIN_PASSWORD_LENGTH,
  normalizeEmail,
  validateLogin,
  validateSignup,
  getPasswordStrength,
  getDashboardUrl,
  redirectToDashboard,
  getErrorMessage,
};
