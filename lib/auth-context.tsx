"use client";

import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from "react";
import { User, AuthState } from "@/types/product";

// ============================================
// Auth Context Types
// ============================================

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<any>; 
  signup: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => void;
  setUser: (user: User | null) => void;
  loading: boolean;
}
const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Persistence: Load user from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem("glamour_user");
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        console.error("Failed to parse saved user", e);
      }
    }
    setLoading(false);
  }, []);

  // Persistence: Save user to localStorage on change
  useEffect(() => {
    if (user) {
      localStorage.setItem("glamour_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("glamour_user");
    }
  }, [user]);

const login = useCallback(async (email: string, password: string): Promise<any> => {
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setUser(data.user);
        return data.user;
      } else {
        return null;
      }
    } catch (error) {
      console.error("Login Error:", error);
      return null;
    }
  }, []);

const signup = useCallback(async (name: string, email: string, password: string): Promise<boolean> => {
  try {
    const response = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await response.json();

    if (response.ok && data.success) {
      return true; 
    }
    return false;
  } catch (error) {
    console.error("Signup error:", error);
    return false;
  }
}, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem("glamour_user");
  }, []);

  const updateProfile = useCallback((data: Partial<User>) => {
    setUser((prev) => (prev ? { ...prev, ...data } : null));
  }, []);

 return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        signup,
        logout,
        updateProfile,
        setUser,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ============================================
// Custom Hook
// ============================================

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
