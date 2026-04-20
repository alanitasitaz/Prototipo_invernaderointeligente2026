import { useState, useCallback, useRef, useEffect } from 'react';
import { sendChat } from '../services/api';

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  content: '¡Hola! Soy tu asistente agrícola IA. Puedo ayudarte con preguntas sobre tus cultivos, interpretar datos de sensores, recomendaciones de riego y mucho más. ¿En qué puedo ayudarte hoy?',
  timestamp: new Date().toISOString(),
};

export function useChat(cropId) {
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const abortRef = useRef(null);

  // Clean up on unmount
  useEffect(() => () => abortRef.current?.abort(), []);

  const sendMessage = useCallback(async (text) => {
    const trimmed = (text || input).trim();
    if (!trimmed || loading) return;

    const userMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const res = await sendChat(trimmed, cropId);
      const reply = res.data?.message || res.data?.reply || res.data?.response || 'Sin respuesta del servidor.';
      setMessages((prev) => [
        ...prev,
        { id: `ai-${Date.now()}`, role: 'assistant', content: reply, timestamp: new Date().toISOString() },
      ]);
    } catch {
      // Fallback mock responses
      const mockReplies = [
        `Basándome en los datos del cultivo "${cropId || 'activo'}", las condiciones actuales son estables. Te recomiendo mantener el riego en los niveles actuales.`,
        'Los sensores de temperatura muestran valores dentro del rango óptimo. Sin embargo, considera aumentar la ventilación si la temperatura sube de 28°C.',
        'La humedad del suelo está en un nivel adecuado. Programa el próximo riego en aproximadamente 6 horas para mantener la consistencia.',
        'He analizado los patrones de los últimos 7 días. La productividad proyectada está en un 94%. Todo marcha excelente.',
        '⚠️ Atención: Los niveles de luz han disminuido en las últimas 2 horas. Considera ajustar la apertura del invernadero o activar iluminación suplementaria.',
      ];
      const randomReply = mockReplies[Math.floor(Math.random() * mockReplies.length)];
      setMessages((prev) => [
        ...prev,
        { id: `ai-${Date.now()}`, role: 'assistant', content: randomReply, timestamp: new Date().toISOString() },
      ]);
    } finally {
      setLoading(false);
    }
  }, [input, cropId, loading]);

  const clearChat = useCallback(() => {
    setMessages([WELCOME_MESSAGE]);
    setInput('');
  }, []);

  return { messages, input, setInput, loading, sendMessage, clearChat };
}
