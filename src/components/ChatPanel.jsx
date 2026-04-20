import { useEffect, useRef } from 'react';
import { X, Send, Bot, User, Trash2, Loader2 } from 'lucide-react';
import { useChat } from '../hooks/useChat';
import { useCrops } from '../context/CropContext';

function ChatMessage({ msg }) {
  const isBot = msg.role === 'assistant';
  return (
    <div className={`flex gap-2.5 animate-fade-in ${isBot ? '' : 'flex-row-reverse'}`}>
      <div className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs ${
        isBot
          ? 'bg-gradient-to-br from-brand-green to-teal-600 text-dark-900'
          : 'bg-dark-600 text-gray-300'
      }`}>
        {isBot ? <Bot className="w-4 h-4" /> : <User className="w-3.5 h-3.5" />}
      </div>
      <div className={`max-w-[80%] ${isBot ? '' : 'items-end'} flex flex-col gap-1`}>
        <div className={`px-3 py-2 rounded-2xl text-sm leading-relaxed ${
          isBot
            ? 'bg-dark-700 text-gray-200 rounded-tl-sm'
            : 'bg-brand-green bg-opacity-20 text-gray-100 border border-green-800 rounded-tr-sm'
        }`}>
          {msg.content}
        </div>
        <span className="text-xs text-gray-600 px-1">
          {new Date(msg.timestamp).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </div>
  );
}

export default function ChatPanel({ open, onClose }) {
  const { activeCrop } = useCrops();
  const { messages, input, setInput, loading, sendMessage, clearChat } = useChat(activeCrop?.id);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 300);
  }, [open]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const QUICK_QUESTIONS = [
    '¿El cultivo está en buen estado?',
    '¿Cuándo debo regar?',
    'Analiza la temperatura',
  ];

  return (
    <>
      {/* Overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black bg-opacity-40 z-40 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Panel */}
      <aside
        className={`
          fixed right-0 top-0 h-full w-full md:w-[380px] z-50
          bg-dark-800 border-l border-dark-600 flex flex-col
          transition-transform duration-300 ease-out
          ${open ? 'translate-x-0' : 'translate-x-full'}
        `}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-dark-600 bg-dark-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-brand-green to-teal-600 rounded-xl flex items-center justify-center shadow-neon-green">
              <Bot className="w-5 h-5 text-dark-900" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-gray-100">Asistente IA</h2>
              <p className="text-xs text-brand-green flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-brand-green rounded-full animate-pulse-slow" />
                {activeCrop ? activeCrop.name : 'En línea'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={clearChat}
              className="p-2 rounded-lg text-gray-500 hover:text-gray-300 hover:bg-dark-700 transition-colors"
              title="Limpiar chat"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              id="chat-close-btn"
              className="p-2 rounded-lg text-gray-500 hover:text-gray-300 hover:bg-dark-700 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => (
            <ChatMessage key={msg.id} msg={msg} />
          ))}
          {loading && (
            <div className="flex gap-2.5">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-green to-teal-600 flex items-center justify-center">
                <Bot className="w-4 h-4 text-dark-900" />
              </div>
              <div className="bg-dark-700 rounded-2xl rounded-tl-sm px-4 py-3">
                <Loader2 className="w-4 h-4 text-brand-green animate-spin" />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick questions */}
        {messages.length <= 1 && (
          <div className="px-4 pb-3 flex flex-wrap gap-2">
            {QUICK_QUESTIONS.map((q) => (
              <button
                key={q}
                onClick={() => sendMessage(q)}
                className="text-xs px-3 py-1.5 rounded-full border border-dark-500 text-gray-400 hover:border-brand-green hover:text-brand-green transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="p-4 border-t border-dark-600 bg-dark-800">
          <div className="flex items-end gap-2 bg-dark-700 border border-dark-500 rounded-2xl px-4 py-3 focus-within:border-brand-green transition-colors">
            <textarea
              ref={inputRef}
              id="chat-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Pregunta sobre tus cultivos..."
              rows={1}
              className="flex-1 bg-transparent text-sm text-gray-100 placeholder-gray-600 outline-none resize-none max-h-24"
            />
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || loading}
              className={`flex-shrink-0 p-1.5 rounded-xl transition-all duration-200 ${
                input.trim() && !loading
                  ? 'bg-brand-green text-dark-900 hover:bg-green-400 hover:shadow-neon-green'
                  : 'bg-dark-600 text-gray-600 cursor-not-allowed'
              }`}
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-gray-600 text-center mt-2">Enter para enviar · Shift+Enter para nueva línea</p>
        </div>
      </aside>
    </>
  );
}
