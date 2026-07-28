import React, { createContext, useContext, useState, useEffect } from 'react';

interface UserProfile {
  id: number;
  username: string;
  email: string;
  role: string; // ROLE_ADMIN, ROLE_MANAGER, ROLE_CASHIER
}

interface AuthContextType {
  token: string | null;
  user: UserProfile | null;
  isAuthenticated: boolean;
  login: (token: string, user: UserProfile) => void;
  logout: () => void;
  hasRole: (roles: string[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(localStorage.getItem('elite_token'));
  const [user, setUser] = useState<UserProfile | null>(() => {
    const savedUser = localStorage.getItem('elite_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const login = (token: string, userProfile: UserProfile) => {
    localStorage.setItem('elite_token', token);
    localStorage.setItem('elite_user', JSON.stringify(userProfile));
    setToken(token);
    setUser(userProfile);
  };

  const logout = () => {
    localStorage.removeItem('elite_token');
    localStorage.removeItem('elite_user');
    setToken(null);
    setUser(null);
  };

  const hasRole = (allowedRoles: string[]) => {
    if (!user) return false;
    return allowedRoles.includes(user.role);
  };

  return (
    <AuthContext.Provider value={{ token, user, isAuthenticated: !!token, login, logout, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
