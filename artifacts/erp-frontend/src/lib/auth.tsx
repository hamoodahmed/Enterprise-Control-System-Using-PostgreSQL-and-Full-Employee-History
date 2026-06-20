import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useLocation } from "wouter";
import { useGetMe, User, setAuthTokenGetter } from "@workspace/api-client-react";

interface AuthContextType {
  user: User | null | undefined;
  isLoading: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [, setLocation] = useLocation();
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("erp_token"));

  useEffect(() => {
    setAuthTokenGetter(() => localStorage.getItem("erp_token"));
  }, []);

  const { data: user, isLoading, isError } = useGetMe({
    query: {
      enabled: !!token,
      retry: false,
    }
  });

  const handleLogin = (newToken: string, user: User) => {
    localStorage.setItem("erp_token", newToken);
    setToken(newToken);
  };

  const handleLogout = () => {
    localStorage.removeItem("erp_token");
    setToken(null);
    setLocation("/login");
  };

  useEffect(() => {
    if (isError) {
      handleLogout();
    }
  }, [isError]);

  const isAuthenticated = !!token && !!user;

  return (
    <AuthContext.Provider value={{
      user: isAuthenticated ? user : null,
      isLoading: isLoading && !!token,
      login: handleLogin,
      logout: handleLogout,
      isAuthenticated,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
