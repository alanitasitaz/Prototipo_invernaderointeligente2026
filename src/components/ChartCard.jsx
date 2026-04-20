import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';

const THEME = {
  temperature: { color: '#ef4444', label: 'Temperatura', unit: '°C' },
  humidity: { color: '#3b82f6', label: 'Humedad', unit: '%' },
  soilMoisture: { color: '#22c55e', label: 'Humedad Suelo', unit: '%' },
  light: { color: '#eab308', label: 'Luz', unit: 'lux' },
};

function CustomTooltip({ active, payload, label, unit }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card px-3 py-2 text-xs">
      <p className="text-gray-400 mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} className="font-semibold" style={{ color: p.color }}>
          {p.value} {unit}
        </p>
      ))}
    </div>
  );
}

export default function ChartCard({ dataKey, data, title }) {
  const theme = THEME[dataKey] || { color: '#22c55e', label: dataKey, unit: '' };
  const displayTitle = title || theme.label;

  // Compute min/max for reference lines
  const values = data?.map((d) => d[dataKey]).filter(Boolean) || [];
  const avg = values.length ? (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1) : null;

  return (
    <div className="glass-card p-5 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-gray-200">{displayTitle}</h3>
          <p className="text-xs text-gray-500 mt-0.5">Últimas 12 horas</p>
        </div>
        {avg !== null && (
          <div
            className="px-2.5 py-1 rounded-lg text-xs font-semibold"
            style={{ backgroundColor: `${theme.color}20`, color: theme.color }}
          >
            Prom: {avg} {theme.unit}
          </div>
        )}
      </div>

      <ResponsiveContainer width="100%" height={180}>
        <LineChart data={data} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
          <defs>
            <linearGradient id={`gradient-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={theme.color} stopOpacity={0.3} />
              <stop offset="95%" stopColor={theme.color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e2d42" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 10, fill: '#6b7280' }}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fontSize: 10, fill: '#6b7280' }}
            tickLine={false}
            axisLine={false}
            width={40}
          />
          <Tooltip content={<CustomTooltip unit={theme.unit} />} />
          {avg !== null && (
            <ReferenceLine y={parseFloat(avg)} stroke={theme.color} strokeDasharray="4 4" strokeOpacity={0.4} />
          )}
          <Line
            type="monotone"
            dataKey={dataKey}
            stroke={theme.color}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, strokeWidth: 2, stroke: theme.color, fill: '#0f1724' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
