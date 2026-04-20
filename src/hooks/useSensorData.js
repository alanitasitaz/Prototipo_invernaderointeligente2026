import { useState, useEffect, useCallback, useRef } from 'react';
import { getReadings } from '../services/api';

// Generate mock sensor data for UI demonstration
function generateMockReadings(cropId) {
  const now = Date.now();
  const points = 24; // last 24 data points
  return Array.from({ length: points }, (_, i) => {
    const time = new Date(now - (points - 1 - i) * 30 * 60 * 1000);
    return {
      timestamp: time.toISOString(),
      label: `${time.getHours().toString().padStart(2, '0')}:${time.getMinutes().toString().padStart(2, '0')}`,
      temperature: parseFloat((22 + Math.sin(i * 0.4) * 4 + Math.random() * 1.5).toFixed(1)),
      humidity: parseFloat((65 + Math.sin(i * 0.3) * 10 + Math.random() * 3).toFixed(1)),
      soilMoisture: parseFloat((55 + Math.cos(i * 0.5) * 8 + Math.random() * 2).toFixed(1)),
      light: parseFloat((Math.max(0, 800 + Math.sin(i * 0.6) * 600 + Math.random() * 50)).toFixed(0)),
    };
  });
}

function generateStats(readings) {
  if (!readings.length) return null;
  const last = readings[readings.length - 1];
  return {
    temperature: { value: last.temperature, unit: '°C', status: last.temperature > 30 ? 'critical' : last.temperature > 25 ? 'warning' : 'optimal' },
    humidity: { value: last.humidity, unit: '%', status: last.humidity < 40 ? 'critical' : last.humidity < 50 ? 'warning' : 'optimal' },
    soilMoisture: { value: last.soilMoisture, unit: '%', status: last.soilMoisture < 30 ? 'critical' : last.soilMoisture < 45 ? 'warning' : 'optimal' },
    light: { value: last.light, unit: 'lux', status: last.light < 200 ? 'critical' : last.light < 400 ? 'warning' : 'optimal' },
  };
}

export function useSensorData(cropId, pollInterval = 30000) {
  const [readings, setReadings] = useState(() => generateMockReadings(cropId));
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [usingMock, setUsingMock] = useState(true);
  const intervalRef = useRef(null);

  const fetchReadings = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getReadings(cropId);
      const data = res.data?.readings || res.data || [];
      setReadings(data);
      setStats(generateStats(data));
      setUsingMock(false);
      setError(null);
    } catch {
      // Backend not connected; keep using mock data
      const mock = generateMockReadings(cropId);
      setReadings(mock);
      setStats(generateStats(mock));
      setUsingMock(true);
    } finally {
      setLoading(false);
    }
  }, [cropId]);

  useEffect(() => {
    // Compute initial stats from mock
    setStats(generateStats(readings));

    fetchReadings();

    intervalRef.current = setInterval(() => {
      if (usingMock) {
        // Simulate live data update
        const mock = generateMockReadings(cropId);
        setReadings(mock);
        setStats(generateStats(mock));
      } else {
        fetchReadings();
      }
    }, pollInterval);

    return () => clearInterval(intervalRef.current);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cropId]);

  return { readings, stats, loading, error, usingMock };
}
