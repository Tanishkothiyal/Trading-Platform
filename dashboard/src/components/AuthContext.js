import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../api";
import { redirectToLogin } from "../auth";

const AuthContext = createContext({
  user: null,
  loading: true,
  error: "",
  logout: async () => {},
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadSession = async () => {
      try {
        // The JWT is stored in an httpOnly cookie, so the backend must confirm it.
        const { data } = await api.get("/me");

        if (!active) return;

        if (!data || !data.success || !data.user) {
          redirectToLogin();
          return;
        }

        setUser(data.user);
      } catch (requestError) {
        if (!active) return;

        if (requestError?.response?.status === 401) {
          redirectToLogin();
          return;
        }

        setError(
          "We couldn't verify your session. Check your connection and try again."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadSession();
    return () => {
      active = false;
    };
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post("/logout");
    } finally {
      setUser(null);
      redirectToLogin();
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, error, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

export default AuthContext;
