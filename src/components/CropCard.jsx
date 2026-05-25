import { useState } from 'react';
import { MapPin, Calendar, Activity, Edit, Trash2, MoreVertical } from 'lucide-react';
import { useCrops } from '../context/CropContext';

const STATUS_CONFIG = {
  optimal: {
    badge: 'status-online',
    text: 'Óptimo',
    borderColor: 'border-brand-green',
    glow: 'hover:shadow-neon-green',
  },
  warning: {
    badge: 'status-warning',
    text: 'Alerta',
    borderColor: 'border-brand-yellow',
    glow: 'hover:shadow-neon-yellow',
  },
  critical: {
    badge: 'status-error',
    text: 'Crítico',
    borderColor: 'border-brand-red',
    glow: 'hover:shadow-neon-red',
  },
};

/**
 * CropCard
 *
 * Props:
 *   crop        — Objeto cultivo
 *   onEdit      — Callback(crop) para abrir el modal de edición
 *   onDelete    — Callback(crop) para abrir el modal de eliminación
 */
export default function CropCard({ crop, onEdit, onDelete }) {
  const { activeCrop, setActiveCrop } = useCrops();
  const config = STATUS_CONFIG[crop.status] || STATUS_CONFIG.optimal;
  const isActive = activeCrop?.id === crop.id;

  // Controla visibilidad del mini-menú de acciones
  const [menuOpen, setMenuOpen] = useState(false);

  const daysPlanted = crop.plantedAt
    ? Math.floor((Date.now() - new Date(crop.plantedAt)) / (1000 * 60 * 60 * 24))
    : 0;

  const handleMenuToggle = (e) => {
    e.stopPropagation();
    setMenuOpen((v) => !v);
  };

  const handleEdit = (e) => {
    e.stopPropagation();
    setMenuOpen(false);
    onEdit?.(crop);
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    setMenuOpen(false);
    onDelete?.(crop);
  };

  return (
    <div className="relative group">
      {/* Card principal — clickable para activar */}
      <button
        onClick={() => setActiveCrop(crop)}
        className={`
          w-full text-left glass-card p-4 transition-all duration-200 cursor-pointer
          border-l-4 ${config.borderColor} ${config.glow}
          ${isActive ? 'ring-2 ring-brand-green ring-opacity-50 bg-opacity-100' : 'hover:-translate-y-0.5'}
        `}
      >
        <div className="flex items-start gap-3">
          <div className="text-3xl flex-shrink-0">{crop.thumbnail || '🌱'}</div>
          <div className="flex-1 min-w-0 pr-8">
            {/* Title row */}
            <div className="flex items-center justify-between gap-2 mb-1">
              <h3 className="text-sm font-semibold text-gray-100 truncate">{crop.name}</h3>
              <span className={config.badge}>{config.text}</span>
            </div>
            <p className="text-xs text-gray-500 italic truncate mb-2">{crop.species}</p>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-gray-400">
                <MapPin className="w-3 h-3 text-gray-600 flex-shrink-0" />
                <span className="truncate">{crop.location}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-gray-400">
                <Activity className="w-3 h-3 text-gray-600 flex-shrink-0" />
                <span>{daysPlanted} días activo</span>
              </div>
              {crop.expectedHarvest && (
                <div className="flex items-center gap-1.5 text-xs text-gray-400">
                  <Calendar className="w-3 h-3 text-gray-600 flex-shrink-0" />
                  <span>
                    Cosecha:{' '}
                    {new Date(crop.expectedHarvest).toLocaleDateString('es-CO', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {isActive && (
          <div className="mt-3 pt-3 border-t border-dark-600">
            <p className="text-xs text-brand-green font-medium flex items-center gap-1">
              <span className="w-2 h-2 bg-brand-green rounded-full animate-pulse-slow" />
              Monitoreando activamente
            </p>
          </div>
        )}
      </button>

      {/* ── Botón de acciones (⋮) ── visible en hover o cuando menú está abierto */}
      <div className="absolute top-3 right-3">
        <button
          onClick={handleMenuToggle}
          title="Opciones"
          aria-label="Opciones del cultivo"
          className={`
            p-1.5 rounded-lg transition-all duration-150
            text-gray-500 hover:text-gray-300 hover:bg-dark-600
            ${menuOpen ? 'bg-dark-600 text-gray-300' : 'opacity-0 group-hover:opacity-100'}
          `}
        >
          <MoreVertical className="w-4 h-4" />
        </button>

        {/* Dropdown menu */}
        {menuOpen && (
          <>
            {/* Overlay invisible para cerrar al hacer clic fuera */}
            <div
              className="fixed inset-0 z-30"
              onClick={(e) => { e.stopPropagation(); setMenuOpen(false); }}
            />
            <div
              className="absolute right-0 top-8 z-40 min-w-[140px] py-1
                bg-dark-700 border border-dark-500 rounded-xl shadow-glass
                animate-fade-in overflow-hidden"
            >
              <button
                onClick={handleEdit}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-gray-300
                  hover:bg-dark-600 hover:text-gray-100 transition-colors text-left"
              >
                <Edit className="w-3.5 h-3.5 text-brand-green flex-shrink-0" />
                Editar cultivo
              </button>
              <div className="h-px bg-dark-600 mx-2" />
              <button
                onClick={handleDelete}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-gray-300
                  hover:bg-red-900 hover:bg-opacity-30 hover:text-red-400 transition-colors text-left"
              >
                <Trash2 className="w-3.5 h-3.5 text-red-400 flex-shrink-0" />
                Eliminar
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
