import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Leaf,
  LayoutDashboard,
  PlusCircle,
  Settings,
  ChevronLeft,
  ChevronRight,
  BarChart3,
  Bell,
  LogOut,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/crops/new', icon: PlusCircle, label: 'Nuevo Cultivo' },
  { to: '/analytics', icon: BarChart3, label: 'Analíticas' },
  { to: '/alerts', icon: Bell, label: 'Alertas' },
  { to: '/settings', icon: Settings, label: 'Ajustes' },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { pathname } = useLocation();
  const { logout, user } = useAuth();

  return (
    <aside
      className={`
        hidden md:flex flex-col h-screen sticky top-0
        bg-dark-800 border-r border-dark-600
        transition-all duration-300 ease-in-out
        ${collapsed ? 'w-20' : 'w-64'}
      `}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 p-4 border-b border-dark-600 min-h-[72px]">
        <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-brand-green to-teal-600 rounded-xl flex items-center justify-center shadow-neon-green">
          <Leaf className="w-5 h-5 text-dark-900" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <p className="text-sm font-bold text-gray-100 leading-tight truncate">Smart</p>
            <p className="text-xs text-brand-green font-semibold truncate">Greenhouse</p>
          </div>
        )}
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="ml-auto p-1.5 rounded-lg text-gray-500 hover:text-gray-200 hover:bg-dark-700 transition-colors"
          aria-label={collapsed ? 'Expandir sidebar' : 'Colapsar sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => {
          const active = pathname === to;
          return (
            <Link
              key={to}
              to={to}
              className={`
                flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm
                transition-all duration-200 group
                ${active
                  ? 'bg-brand-green bg-opacity-15 text-brand-green border-l-2 border-brand-green pl-2.5'
                  : 'text-gray-400 hover:bg-dark-700 hover:text-gray-100'
                }
              `}
            >
              <Icon className={`w-5 h-5 flex-shrink-0 ${active ? 'text-brand-green' : 'text-gray-500 group-hover:text-gray-300'}`} />
              {!collapsed && <span className="truncate">{label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* User profile + logout */}
      <div className="p-3 border-t border-dark-600">
        {!collapsed && user && (
          <div className="flex items-center gap-3 px-3 py-2 mb-2 rounded-xl bg-dark-700">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-green to-teal-600 flex items-center justify-center text-dark-900 font-bold text-sm flex-shrink-0">
              {user.name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="overflow-hidden flex-1">
              <p className="text-xs font-semibold text-gray-200 truncate">{user.name || 'Usuario'}</p>
              <p className="text-xs text-gray-500 truncate">{user.email}</p>
            </div>
          </div>
        )}
        <button
          onClick={logout}
          className={`
            w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
            text-gray-400 hover:bg-red-900 hover:bg-opacity-30 hover:text-brand-red 
            transition-all duration-200
            ${collapsed ? 'justify-center' : ''}
          `}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span>Cerrar Sesión</span>}
        </button>
      </div>
    </aside>
  );
}
