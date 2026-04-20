import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CropProvider } from './context/CropContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import ChatPanel from './components/ChatPanel';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import NewCropPage from './pages/NewCropPage';

// Layout wrapper for authenticated pages (has sidebar + navbar + chat)
function AppLayout() {
  const [chatOpen, setChatOpen] = useState(false);
  return (
    <div className="flex h-screen overflow-hidden bg-dark-900">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Navbar onChatToggle={() => setChatOpen((o) => !o)} chatOpen={chatOpen} />
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
      <ChatPanel open={chatOpen} onClose={() => setChatOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CropProvider>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Protected routes with layout */}
            <Route
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/crops/new" element={<NewCropPage />} />
              <Route path="/analytics" element={
                <div className="flex-1 flex items-center justify-center p-6 text-gray-400">
                  <div className="text-center">
                    <p className="text-4xl mb-4">📈</p>
                    <p className="text-xl font-semibold text-gray-300 mb-2">Analíticas</p>
                    <p className="text-sm">Próximamente — módulo de análisis avanzado</p>
                  </div>
                </div>
              } />
              <Route path="/alerts" element={
                <div className="flex-1 flex items-center justify-center p-6 text-gray-400">
                  <div className="text-center">
                    <p className="text-4xl mb-4">🔔</p>
                    <p className="text-xl font-semibold text-gray-300 mb-2">Alertas</p>
                    <p className="text-sm">Próximamente — sistema de alertas en tiempo real</p>
                  </div>
                </div>
              } />
              <Route path="/settings" element={
                <div className="flex-1 flex items-center justify-center p-6 text-gray-400">
                  <div className="text-center">
                    <p className="text-4xl mb-4">⚙️</p>
                    <p className="text-xl font-semibold text-gray-300 mb-2">Ajustes</p>
                    <p className="text-sm">Próximamente — configuración de cuenta y notificaciones</p>
                  </div>
                </div>
              } />
            </Route>

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </CropProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
