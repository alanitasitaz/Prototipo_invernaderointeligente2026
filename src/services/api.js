import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5678/webhook';

// ─── Clave unificada del token en localStorage ───────────────────────────────
// Todos los módulos deben usar esta misma constante para leer/escribir el JWT.
export const TOKEN_KEY = 'token';

// ─── Cliente axios central ────────────────────────────────────────────────────
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor de petición: adjunta el JWT automáticamente a cada request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor de respuesta: si el backend devuelve 401, cierra la sesión
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ─── Autenticación ────────────────────────────────────────────────────────────
export const login    = (data) => api.post('/login', data);
export const register = (data) => api.post('/register', data);

// ─── Lecturas de Sensores ─────────────────────────────────────────────────────
export const getReadings = (cropId) => api.get('/readings', { params: { cropId } });

// ─── Invernaderos / Cultivos ──────────────────────────────────────────────────
export const searchCrops = (query)  => api.get('/crops/search', { params: { q: query } });
export const getCrops    = ()       => api.get('/greenhouses');
export const createCrop  = (data)   => api.post('/greenhouse/create', data);
export const updateCrop  = (id, data) => api.patch(`/crops/${id}`, data);
export const deleteCrop  = (id)     => api.delete(`/crops/${id}`);

// ─── AI Chat ──────────────────────────────────────────────────────────────────
export const sendChat = (message, cropId) => api.post('/chat', { message, cropId });

export default api;