import { createContext, useContext, useState, type ReactNode, useEffect } from "react";
import api from "./api";

export interface User {
  name: string;
  email?: string;
  followers: string[];
  following: string[];
}

interface AuthContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  updateFollowing: (targetUser: string, isFollowing: boolean) => void;
}

interface AuthProviderProps {
  children: ReactNode;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const res = await api.get("/me");
        setUser(res.data);
      } catch {
        setUser(null);
      }
    };
    fetchCurrentUser();
  }, []);

  const updateFollowing = (targetUser: string, isFollowing: boolean) => {
    setUser((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        following: isFollowing
          ? [...prev.following, targetUser]
          : prev.following.filter((u) => u !== targetUser),
      };
    });
  };

  return (
    <AuthContext.Provider value={{ user, setUser, updateFollowing }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
