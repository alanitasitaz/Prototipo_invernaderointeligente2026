import { MapPin, Calendar, Activity } from 'lucide-react';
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

export default function CropCard({ crop }) {
  const { activeCrop, setActiveCrop } = useCrops();
  const config = STATUS_CONFIG[crop.status] || STATUS_CONFIG.optimal;
  const isActive = activeCrop?.id === crop.id;

  const daysPlanted = crop.plantedAt
    ? Math.floor((Date.now() - new Date(crop.plantedAt)) / (1000 * 60 * 60 * 24))
    : 0;

  return (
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
        <div className="flex-1 min-w-0">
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
                <span>Cosecha: {new Date(crop.expectedHarvest).toLocaleDateString('es-CO', { month: 'short', day: 'numeric' })}</span>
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
  );
}
