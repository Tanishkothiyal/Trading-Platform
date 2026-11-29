import axios from "axios";

import { API_BASE_URL, redirectToLogin } from "./auth";

// One Axios instance for the whole dashboard:
// - the auth cookie is an httpOnly cookie, so every request needs credentials
// - a 401 always sends the user back to the marketing site's login page
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 15000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      redirectToLogin();
    }
    return Promise.reject(error);
  }
);

export const getApiError = (
  error,
  fallback = "Something went wrong. Please try again."
) => {
  const response = error?.response;
  const message = response?.data?.message;

  if (message) {
    return Array.isArray(message) ? message.join(" ") : String(message);
  }
  if (!response) {
    if (error?.code === "ECONNABORTED") {
      return "The server took too long to respond. Please try again.";
    }
    return "Unable to connect to the server. Check your connection and try again.";
  }
  if (response.status === 401) return "Please log in to continue.";
  if (response.status === 429) {
    return "Too many requests. Please wait a moment and try again.";
  }
  return fallback;
};

export default api;
