import { createContext, useContext, useEffect, useState } from "react";
import { adminApi } from "../lib/api";

const AdminContext = createContext(null);
const TOKEN_KEY = "portfolio_admin_token";

export const AdminProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem(TOKEN_KEY) || "");
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const hydrateAdmin = async (nextToken = token) => {
    if (!nextToken) {
      setAdmin(null);
      setLoading(false);
      return;
    }

    try {
      const response = await adminApi.me(nextToken);
      setAdmin(response.admin);
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      setToken("");
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    hydrateAdmin();
  }, []);

  const login = async (email, password) => {
    const response = await adminApi.login({ email, password });
    localStorage.setItem(TOKEN_KEY, response.token);
    setToken(response.token);
    setAdmin(response.admin);
    return response;
  };

  const logout = async () => {
    try {
      if (token) {
        await adminApi.logout(token);
      }
    } finally {
      localStorage.removeItem(TOKEN_KEY);
      setToken("");
      setAdmin(null);
    }
  };

  return (
    <AdminContext.Provider
      value={{
        token,
        admin,
        loading,
        isAuthenticated: Boolean(admin),
        login,
        logout,
        refreshAdmin: hydrateAdmin,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const context = useContext(AdminContext);

  if (!context) {
    throw new Error("useAdmin must be used within AdminProvider");
  }

  return context;
};
