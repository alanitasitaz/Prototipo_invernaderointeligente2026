import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Leaf, Bell, Search, Menu, X, MessageSquare, User } from 'lucide-react';

export default function Navbar({ onChatToggle, chatOpen }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const { pathname } = useLocation();

  const PAGE_TITLES = {
    '/dashboard': 'Dashboard',
    '/crops/new': 'Nuevo Cultivo',
    '/analytics': 'Analíticas',
    '/alerts': 'Alertas',
    '/settings': 'Ajustes',
  };

  return (
    <header className="sticky top-0 z-30 bg-dark-800 bg-opacity-95 backdrop-blur-sm border-b border-dark-600">
      <div className="flex items-center justify-between px-4 md:px-6 h-[72px]">
        {/* Mobile logo */}
        <div className="flex items-center gap-3 md:hidden">
          <div className="w-9 h-9 bg-gradient-to-br from-brand-green to-teal-600 rounded-xl flex items-center justify-center shadow-neon-green">
            <Leaf className="w-4 h-4 text-dark-900" />
          </div>
          <span className="font-bold text-sm text-gray-100">Smart Greenhouse</span>
        </div>

        {/* Desktop page title */}
        <h1 className="hidden md:block text-xl font-bold text-gray-100">
          {PAGE_TITLES[pathname] || 'Smart Greenhouse'}
        </h1>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {/* Search (desktop) */}
          <div className="hidden md:flex items-center gap-2 bg-dark-700 border border-dark-500 rounded-xl px-3 py-2 text-sm text-gray-500 w-52 hover:border-dark-400 transition-colors cursor-pointer">
            <Search className="w-4 h-4" />
            <span>Buscar cultivo...</span>
          </div>

          {/* Notifications */}
          <button className="relative p-2.5 rounded-xl text-gray-400 hover:bg-dark-700 hover:text-gray-100 transition-colors">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-brand-red rounded-full ring-2 ring-dark-800" />
          </button>

          {/* AI Chat toggle */}
          <button
            id="chat-toggle-btn"
            onClick={onChatToggle}
            className={`p-2.5 rounded-xl transition-all duration-200 ${
              chatOpen
                ? 'bg-brand-green bg-opacity-20 text-brand-green shadow-neon-green'
                : 'text-gray-400 hover:bg-dark-700 hover:text-gray-100'
            }`}
            title="Asistente IA"
          >
            <MessageSquare className="w-5 h-5" />
          </button>

          {/* User avatar */}
          <button className="flex items-center gap-2 p-1 pl-2 rounded-xl hover:bg-dark-700 transition-colors">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-green to-teal-600 flex items-center justify-center text-dark-900 font-bold text-sm">
              {user?.name?.[0]?.toUpperCase() || <User className="w-4 h-4" />}
            </div>
            <span className="hidden md:block text-sm font-medium text-gray-300 pr-1">
              {user?.name?.split(' ')[0] || 'Usuario'}
            </span>
          </button>

          {/* Mobile menu toggle */}
          <button
            className="md:hidden p-2.5 rounded-xl text-gray-400 hover:bg-dark-700 hover:text-gray-100 transition-colors"
            onClick={() => setMobileMenuOpen((o) => !o)}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-dark-800 border-t border-dark-600 px-4 py-3 space-y-1 animate-fade-in">
          {[
            { to: '/dashboard', label: 'Dashboard' },
            { to: '/crops/new', label: 'Nuevo Cultivo' },
            { to: '/analytics', label: 'Analíticas' },
          ].map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                pathname === to ? 'bg-brand-green bg-opacity-15 text-brand-green' : 'text-gray-400 hover:bg-dark-700 hover:text-gray-100'
              }`}
            >
              {label}
            </Link>
          ))}
          <button
            onClick={logout}
            className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium text-brand-red hover:bg-red-900 hover:bg-opacity-30 transition-colors"
          >
            Cerrar Sesión
          </button>
        </div>
      )}
    </header>
  );
}
