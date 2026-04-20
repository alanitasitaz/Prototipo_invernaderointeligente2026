import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

const STATUS_STYLES = {
  optimal: {
    border: 'border-brand-green',
    icon: 'text-brand-green bg-green-900 bg-opacity-40',
    badge: 'status-online',
    badgeText: 'Óptimo',
    glow: 'shadow-neon-green',
  },
  warning: {
    border: 'border-brand-yellow',
    icon: 'text-brand-yellow bg-yellow-900 bg-opacity-40',
    badge: 'status-warning',
    badgeText: 'Alerta',
    glow: 'shadow-neon-yellow',
  },
  critical: {
    border: 'border-brand-red',
    icon: 'text-brand-red bg-red-900 bg-opacity-40',
    badge: 'status-error',
    badgeText: 'Crítico',
    glow: 'shadow-neon-red',
  },
};

export default function StatCard({ label, value, unit, icon: Icon, status = 'optimal', trend, trendValue }) {
  const styles = STATUS_STYLES[status] || STATUS_STYLES.optimal;

  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  const trendColor = trend === 'up' ? 'text-brand-green' : trend === 'down' ? 'text-brand-red' : 'text-gray-400';

  return (
    <div className={`glass-card-hover border-l-4 ${styles.border} p-5 animate-fade-in`}>
      <div className="flex items-start justify-between mb-4">
        <div className={`p-2.5 rounded-xl ${styles.icon}`}>
          <Icon className="w-5 h-5" />
        </div>
        <span className={styles.badge}>{styles.badgeText}</span>
      </div>

      <div className="space-y-1">
        <p className="text-gray-400 text-sm font-medium">{label}</p>
        <div className="flex items-end gap-2">
          <span className="text-3xl font-bold text-gray-100 leading-none">{value}</span>
          <span className="text-sm text-gray-500 mb-0.5">{unit}</span>
        </div>
        {trendValue !== undefined && (
          <div className={`flex items-center gap-1 text-xs font-medium ${trendColor}`}>
            <TrendIcon className="w-3 h-3" />
            <span>{trendValue > 0 ? '+' : ''}{trendValue}% vs hora anterior</span>
          </div>
        )}
      </div>
    </div>
  );
}
