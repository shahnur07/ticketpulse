import { createContext, useContext, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    const saved = localStorage.getItem('ticketpulse_auth');
    return saved ? JSON.parse(saved) : { user: null, token: null };
  });

  const persist = (value) => {
    setAuth(value);
    localStorage.setItem('ticketpulse_auth', JSON.stringify(value));
  };

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    persist(data.data);
    return data.data;
  };

  const register = async (name, email, password) => {
    const { data } = await api.post('/auth/register', { name, email, password });
    persist(data.data);
    return data.data;
  };

  const logout = () => persist({ user: null, token: null });

  return (
    <AuthContext.Provider value={{ ...auth, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
