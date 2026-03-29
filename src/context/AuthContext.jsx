import { useState, useEffect, useCallback } from "react";
import API from "@/api";
import { AuthCtx } from "./AuthCtx";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("ecom_token");
    if (!token) {
      setAuthLoading(false);
      return;
    }

    let cancelled = false;
    API.auth
      .getMe()
      .then((d) => { if (!cancelled) setUser(d.user); })
      .catch(() => localStorage.removeItem("ecom_token"))
      .finally(() => { if (!cancelled) setAuthLoading(false); });

    return () => { cancelled = true; };
  }, []);

  const login = useCallback(async (email, password) => {
    const d = await API.auth.login({ email, password });
    localStorage.setItem("ecom_token", d.token);
    setUser(d.user);
  }, []);

  const register = useCallback(async (name, email, password) => {
    const d = await API.auth.register({ name, email, password });
    localStorage.setItem("ecom_token", d.token);
    setUser(d.user);
  }, []);

  const logout = useCallback(() => {
    API.auth.logout().catch(() => {});
    localStorage.removeItem("ecom_token");
    setUser(null);
  }, []);

  return (
    <AuthCtx.Provider value={{ user, authLoading, login, register, logout }}>
      {children}
    </AuthCtx.Provider>
  );
}
