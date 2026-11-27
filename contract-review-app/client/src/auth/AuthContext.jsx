import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { apiRequest } from "../api/http.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    setIsLoading(true);
    setLoadError("");
    apiRequest("/auth/me")
      .then(({ user: currentUser }) => {
        if (active) {
          setUser(currentUser);
        }
      })
      .catch((error) => {
        if (active && error.status !== 401) {
          setLoadError(error.message);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [retryCount]);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      loadError,
      retryAuth: () => setRetryCount((current) => current + 1),
      login: async (credentials) => {
        const result = await apiRequest("/auth/login", {
          method: "POST",
          body: credentials,
        });
        setUser(result.user);
        setLoadError("");
        return result.user;
      },
      register: async (details) => {
        const result = await apiRequest("/auth/register", {
          method: "POST",
          body: details,
        });
        setUser(result.user);
        setLoadError("");
        return result.user;
      },
      logout: async () => {
        await apiRequest("/auth/logout", { method: "POST" });
        setUser(null);
      },
    }),
    [user, isLoading, loadError],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }
  return context;
}
