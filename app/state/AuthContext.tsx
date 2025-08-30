import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { AuthController } from "../controllers/AuthController";
import { storage } from "../services/storage";

// Define or import the User type/interface
export interface User {
  id: string;
  email: string;
  name?: string;
  // add other fields as needed
}

interface AuthContextValue {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (patch: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    (async () => {
      const saved = await storage.get<User>("auth/user");
      if (saved) setUser(saved);
    })();
  }, []);

  const login = async (email: string, password: string) => {
    console.log("AuthContext: login called",password, email);
    const u = await AuthController.login(email, password);
    setUser(u);
    await storage.set("auth/user", u);
  };

  const logout = async () => {
    await AuthController.logout();
    setUser(null);
    await storage.remove("auth/user");
  };

  const updateProfile = async (patch: Partial<User>) => {
    setUser((prev) => {
      const next = { ...(prev as User), ...patch };
      storage.set("auth/user", next);
      return next;
    });
  };

  const value = useMemo(() => ({ user, login, logout, updateProfile }), [user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
