import { createContext, useContext, useState, ReactNode } from 'react';
import type { User } from '@shared/schema';

// Safe user type without password
type SafeUser = Omit<User, 'password'>;

interface AuthContextType {
  user: SafeUser | null;
  login: (user: SafeUser) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SafeUser | null>(() => {
    const stored = localStorage.getItem('securely_user');
    if (!stored) return null;
    
    const parsed = JSON.parse(stored);
    // Remove password if it somehow got stored (defensive)
    const { password, ...safeUser } = parsed;
    return safeUser;
  });

  const login = (userData: SafeUser) => {
    // Ensure no password is stored
    const { password, ...safeUser } = userData as any;
    setUser(safeUser);
    localStorage.setItem('securely_user', JSON.stringify(safeUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('securely_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
