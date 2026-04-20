import axios from 'axios';

const BASE_URL = 'http://localhost:5678/webhook';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Adjuntar JWT token a cada petición
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('greenhouse_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Manejar 401 (No autorizado) globalmente
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('greenhouse_token');
      localStorage.removeItem('greenhouse_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ─── RUTAS CONECTADAS A NUESTRO N8N ───────────────────────────────────────────
// Cambié /auth/login por /login (como está en tu n8n)
export const login = (data) => api.post('/login', data);

// AÚN NO TENEMOS REGISTRO EN N8N (Lo crearemos después)
export const register = (data) => api.post('/register', data);

// ─── Lecturas de Sensores ─────────────────────────────────────────────────────
// Cambié para que apunte a nuestro webhook /readings
export const getReadings = (cropId) => api.get('/readings');

// ─── Invernaderos / Cultivos ──────────────────────────────────────────────────
// AÚN NO TENEMOS BUSCADOR (Usa la data demo del frontend por ahora)
export const searchCrops = (query) => api.get('/crops/search', { params: { q: query } });

// Cambié /crops por /greenhouses (como está en tu n8n)
export const getCrops = () => api.get('/greenhouses');

// Cambié /crops por /greenhouse/create (como está en tu n8n)
export const createCrop = (data) => api.post('/greenhouse/create', data);

// ─── AI Chat ──────────────────────────────────────────────────────────────────
// AÚN NO TENEMOS CHAT IA (Lo conectaremos con Gemini más adelante)
export const sendChat = (message, cropId) => api.post('/chat', { message, cropId });

export default api;