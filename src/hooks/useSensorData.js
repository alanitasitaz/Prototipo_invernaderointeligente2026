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
  if (!readings || !readings.length) return null;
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

      // Nuestro backend n8n devuelve { success: true, data: [...] }
      const rawData = res.data?.data || res.data || [];

      if (rawData.length > 0) {
        // --- TRADUCTOR DE SQLITE A REACT ---
        const timeline = {};

        rawData.forEach(row => {
          // Ajustamos el timestamp de SQLite para que JS lo lea como UTC
          const dateStr = (row.timestamp || "").replace(' ', 'T') + 'Z';
          const d = new Date(dateStr);
          if (isNaN(d.getTime())) return;

          // Agrupamos por minuto (YYYY-MM-DDTHH:MM)
          const timeKey = d.toISOString().substring(0, 16);

          if (!timeline[timeKey]) {
            timeline[timeKey] = {
              timestamp: d.toISOString(),
              label: `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`,
              temperature: 0,
              humidity: 0,
              soilMoisture: 0,
              light: 0
            };
          }

          // Inyectamos el valor al paquete correspondiente
          if (timeline[timeKey][row.sensor_type] !== undefined) {
            timeline[timeKey][row.sensor_type] = row.value;
          }
        });

        // Convertimos a array y ordenamos del más viejo al más nuevo
        let formattedData = Object.values(timeline).sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

        // Rellenamos "huecos" por si un sensor no mandó dato en ese minuto
        for (let i = 1; i < formattedData.length; i++) {
          if (formattedData[i].temperature === 0) formattedData[i].temperature = formattedData[i - 1].temperature;
          if (formattedData[i].humidity === 0) formattedData[i].humidity = formattedData[i - 1].humidity;
          if (formattedData[i].soilMoisture === 0) formattedData[i].soilMoisture = formattedData[i - 1].soilMoisture;
          if (formattedData[i].light === 0) formattedData[i].light = formattedData[i - 1].light;
        }

        // Dejamos solo los últimos 24 puntos para no saturar la gráfica
        formattedData = formattedData.slice(-24);

        setReadings(formattedData);
        setStats(generateStats(formattedData));
        setUsingMock(false);
        setError(null);
      } else {
        throw new Error("Base de datos vacía");
      }
    } catch (err) {
      console.error("Usando datos simulados, error al conectar:", err);
      const mock = generateMockReadings(cropId);
      setReadings(mock);
      setStats(generateStats(mock));
      setUsingMock(true);
    } finally {
      setLoading(false);
    }
  }, [cropId]);

  useEffect(() => {
    // Calculamos estadísticas iniciales
    setStats(generateStats(readings));

    // Llamada inicial a la base de datos
    fetchReadings();

    // Bucle para pedir datos cada 30 segundos
    intervalRef.current = setInterval(() => {
      fetchReadings();
    }, pollInterval);

    return () => clearInterval(intervalRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cropId, pollInterval]);

  return { readings, stats, loading, error, usingMock };
}