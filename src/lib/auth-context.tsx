import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { storage } from './storage';

interface AuthContextType {
  user: User | null;
  login: (matricNumber: string, password: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const session = localStorage.getItem('voting_session');
    if (session) {
      try {
        const userData = JSON.parse(session);
        setUser(userData);
      } catch (e) {
        localStorage.removeItem('voting_session');
      }
    }
    setIsLoading(false);
    storage.initialize();
  }, []);

  const login = async (matricNumber: string, password: string): Promise<boolean> => {
    const users = storage.getUsers();
    const foundUser = users.find(u => u.matricNumber === matricNumber && u.password === password);
    
    if (foundUser) {
      const { password: _, ...userWithoutPassword } = foundUser;
      setUser(userWithoutPassword as User);
      localStorage.setItem('voting_session', JSON.stringify(userWithoutPassword));
      storage.addAuditLog(foundUser.id, 'LOGIN', `User ${foundUser.matricNumber} logged in`);
      return true;
    }
    return false;
  };

  const logout = () => {
    if (user) {
      storage.addAuditLog(user.id, 'LOGOUT', `User ${user.matricNumber} logged out`);
    }
    setUser(null);
    localStorage.removeItem('voting_session');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};