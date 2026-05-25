import { createContext, useContext, useState, useCallback } from 'react';
import { TOKEN_KEY } from '../services/api';

const AuthContext = createContext(null);

// ─── Helper: devuelve los headers JSON + Auth para fetch nativo ───────────────
export function authHeaders() {
  const token = localStorage.getItem(TOKEN_KEY);
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5678/webhook';

export function AuthProvider({ children }) {
  // Inicializamos usuario y token desde localStorage si ya existen
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('greenhouse_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ─── Persiste token y usuario en localStorage ───────────────────────────────
  const persistToken = (tok) => {
    setToken(tok);
    if (tok) localStorage.setItem(TOKEN_KEY, tok);
    else localStorage.removeItem(TOKEN_KEY);
  };

  const persistUser = (userData) => {
    setUser(userData);
    if (userData) localStorage.setItem('greenhouse_user', JSON.stringify(userData));
    else localStorage.removeItem('greenhouse_user');
  };

  // ─── LOGIN REAL ─────────────────────────────────────────────────────────────
  //
  //  POST ${VITE_API_URL}/login
  //  Body:   { email, password }
  //  Espera: { token: "...", user?: { id, name, email } }
  //          o { success: true/false, token: "..." }  (ambos formatos soportados)
  // ────────────────────────────────────────────────────────────────────────────
  const login = useCallback(async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        // El backend devolvió 4xx/5xx
        const msg = data?.message || 'Credenciales incorrectas';
        setError(msg);
        return { success: false, message: msg };
      }

      // n8n puede devolver el token directamente en la raíz o dentro de un array
      // Soportamos: { token } | [{ token }] | { success, token } | { data: { token } }
      const payload = Array.isArray(data) ? data[0] : data;
      const jwt = payload?.token || payload?.data?.token;

      if (!jwt) {
        const msg = 'El servidor no devolvió un token válido';
        setError(msg);
        return { success: false, message: msg };
      }

      persistToken(jwt);
      persistUser(payload?.user || { email });
      return { success: true };
    } catch (err) {
      const msg = 'Error de red. Verifica que tu backend n8n esté activo.';
      setError(msg);
      console.error('[AuthContext] login error:', err);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  }, []);

  // ─── REGISTER ───────────────────────────────────────────────────────────────
  //
  //  POST ${VITE_API_URL}/register
  //  Body:   { name, email, password }
  //  Espera: { token: "...", user?: { ... } }
  // ────────────────────────────────────────────────────────────────────────────
  const register = useCallback(async (name, email, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        const msg = data?.message || 'Error al registrarse. Intenta de nuevo.';
        setError(msg);
        return { success: false, message: msg };
      }

      const payload = Array.isArray(data) ? data[0] : data;
      const jwt = payload?.token || payload?.data?.token;

      if (jwt) {
        persistToken(jwt);
        persistUser(payload?.user || { name, email });
      }

      return { success: true };
    } catch (err) {
      const msg = 'Error de red al registrarse.';
      setError(msg);
      console.error('[AuthContext] register error:', err);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  }, []);

  // ─── LOGOUT ─────────────────────────────────────────────────────────────────
  const logout = useCallback(() => {
    persistToken(null);
    persistUser(null);
    setError(null);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        error,
        login,
        register,
        logout,
        clearError,
        isAuthenticated: !!token,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}