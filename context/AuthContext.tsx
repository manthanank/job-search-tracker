"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: "Candidate" | "Career Admin";
  tier: string;
  avatarUrl: string;
}

interface AuthContextType {
  user: UserSession | null;
  isAuthenticated: boolean;
  login: (email: string, name?: string, role?: "Candidate" | "Career Admin") => void;
  logout: () => void;
  switchRole: () => void;
}

const DEMO_CANDIDATE: UserSession = {
  id: "usr_lead_dev",
  name: "Alex Morgan",
  email: "alex.morgan@huntflow.dev",
  role: "Candidate",
  tier: "Active Job Seeker",
  avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
};

const DEMO_ADMIN: UserSession = {
  id: "usr_admin_002",
  name: "Elena Vance",
  email: "elena.admin@huntflow.dev",
  role: "Career Admin",
  tier: "Recruitment Admin",
  avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  isAuthenticated: false,
  login: () => {},
  logout: () => {},
  switchRole: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSession | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("huntflow_auth_session");
    if (saved) {
      try {
        setUser(JSON.parse(saved));
      } catch {
        setUser(DEMO_CANDIDATE);
      }
    } else {
      setUser(DEMO_CANDIDATE); // Auto-authenticate demo session
    }
  }, []);

  const login = (email: string, name?: string, role: "Candidate" | "Career Admin" = "Candidate") => {
    const newUser: UserSession = {
      id: `usr_${Date.now()}`,
      name: name || email.split("@")[0],
      email,
      role,
      tier: role === "Career Admin" ? "Recruitment Admin" : "Active Job Seeker",
      avatarUrl: DEMO_CANDIDATE.avatarUrl,
    };
    setUser(newUser);
    localStorage.setItem("huntflow_auth_session", JSON.stringify(newUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("huntflow_auth_session");
  };

  const switchRole = () => {
    setUser((prev) => {
      const next = prev?.role === "Career Admin" ? DEMO_CANDIDATE : DEMO_ADMIN;
      localStorage.setItem("huntflow_auth_session", JSON.stringify(next));
      return next;
    });
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout, switchRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
