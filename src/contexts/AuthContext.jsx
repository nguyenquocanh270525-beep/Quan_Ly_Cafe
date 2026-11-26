import React, { createContext, useContext, useState, useEffect } from 'react';
import { storageService } from '../services/storageService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const bootstrap = async () => {
      await storageService.initData();
      setUser(storageService.getCurrentUser());
      setReady(true);
    };
    bootstrap();
  }, []);

  const login = (username, password) => {
    const users = storageService.getAll('users');
    const found = users.find((u) => u.username === username && u.password === password);
    if (!found) {
      return { success: false, message: 'Tên đăng nhập hoặc mật khẩu không chính xác!' };
    }
    const { password: _, ...safeUser } = found;
    storageService.setCurrentUser(safeUser);
    setUser(safeUser);
    return { success: true };
  };

  const logout = () => {
    storageService.setCurrentUser(null);
    setUser(null);
  };

  if (!ready) return null;

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);