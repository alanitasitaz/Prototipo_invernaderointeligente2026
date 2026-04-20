import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { login as apiLogin, register as apiRegister } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('greenhouse_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('greenhouse_token') || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Estos hooks se encargan solos de guardar en localStorage cuando haces login/logout
  useEffect(() => {
    if (token) localStorage.setItem('greenhouse_token', token);
    else localStorage.removeItem('greenhouse_token');
  }, [token]);

  useEffect(() => {
    if (user) localStorage.setItem('greenhouse_user', JSON.stringify(user));
    else localStorage.removeItem('greenhouse_user');
  }, [user]);

  // --- FUNCIÓN LOGIN CORREGIDA ---
  const login = useCallback(async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      // Llamamos a nuestro backend n8n
      const response = await apiLogin({ email, password });

      if (response.data.success) {
        // Actualizamos los estados (los useEffect de arriba lo guardarán en localStorage)
        setToken(response.data.token);
        setUser(response.data.user);
        return { success: true };
      } else {
        setError('Credenciales incorrectas');
        return { success: false };
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Error al conectar con el servidor';
      setError(msg);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (name, email, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRegister({ name, email, password });
      const { token: tok, user: userData } = res.data;
      setToken(tok);
      setUser(userData);
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || 'Error al registrarse. Intenta de nuevo.';
      setError(msg);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    setError(null);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return (
    <AuthContext.Provider value={{ user, token, loading, error, login, register, logout, clearError, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}