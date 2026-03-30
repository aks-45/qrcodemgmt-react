import { createContext, useContext, useMemo, useState } from "react";
import { apiRequest } from "../utils/api";

const AuthContext = createContext(null);

const TOKEN_KEY = "parul_admin_token";
const USER_KEY = "parul_admin_user";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || "");
  const [user, setUser] = useState(() => localStorage.getItem(USER_KEY) || "");

  const isAuthenticated = Boolean(token);

  async function login({ username, password }) {
    const result = await apiRequest("/api/auth/login", {
      method: "POST",
      body: { username, password }
    });

    if (!result.ok) {
      return result;
    }

    const nextToken = result.payload?.data?.token || "";
    const nextUser = result.payload?.data?.username || username;

    localStorage.setItem(TOKEN_KEY, nextToken);
    localStorage.setItem(USER_KEY, nextUser);
    setToken(nextToken);
    setUser(nextUser);

    return result;
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken("");
    setUser("");
  }

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated,
      login,
      logout
    }),
    [isAuthenticated, token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
