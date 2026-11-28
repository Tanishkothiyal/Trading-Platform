import { useCallback, useEffect, useState } from "react";
import axios from "axios";

import { API_BASE_URL } from "./authUtils";

// Reads the signed-in user from the httpOnly session cookie. The cookie itself
// is not readable from JavaScript, so the backend has to confirm the session.
const useCurrentUser = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadUser = async () => {
      try {
        const { data } = await axios.get(`${API_BASE_URL}/me`, {
          withCredentials: true,
          timeout: 15000,
        });
        if (active) {
          setUser(data && data.success && data.user ? data.user : null);
        }
      } catch (error) {
        // A missing or expired session is expected on public pages.
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadUser();
    return () => {
      active = false;
    };
  }, []);

  const logout = useCallback(async () => {
    try {
      await axios.post(
        `${API_BASE_URL}/logout`,
        {},
        { withCredentials: true, timeout: 15000 }
      );
    } finally {
      setUser(null);
    }
  }, []);

  return { user, loading, logout };
};

export default useCurrentUser;
