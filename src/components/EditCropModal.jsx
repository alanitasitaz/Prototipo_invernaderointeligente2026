import { useState, useEffect, useRef, useCallback } from 'react';
import { X, Leaf, MapPin, Calendar, Save, Loader2 } from 'lucide-react';

const EMOJI_OPTIONS = ['🌱', '🍅', '🥬', '🫑', '🌿', '🍓', '🥒', '🌽', '🫚', '🌾'];

/**
 * EditCropModal — Formulario de edición inline de un cultivo.
 *
 * Props:
 *   crop      — Objeto cultivo a editar (null = cerrado)
 *   isOpen    — Controla visibilidad
 *   isSaving  — Estado de carga mientras se ejecuta la petición
 *   onSave    — Callback(updatedFields) al confirmar
 *   onCancel  — Callback al cancelar / cerrar
 */
export default function EditCropModal({ crop, isOpen, isSaving, onSave, onCancel }) {
  const firstInputRef = useRef(null);

  const [form, setForm] = useState({
    name: '',
    location: '',
    expectedHarvest: '',
    thumbnail: '🌱',
  });

  // Sincronizar form al abrir con datos del cultivo actual
  useEffect(() => {
    if (isOpen && crop) {
      setForm({
        name: crop.name || '',
        location: crop.location || '',
        expectedHarvest: crop.expectedHarvest || '',
        thumbnail: crop.thumbnail || '🌱',
      });
      setTimeout(() => firstInputRef.current?.focus(), 50);
    }
  }, [isOpen, crop]);

  // Cerrar con Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape' && !isSaving) onCancel(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isSaving, onCancel]);

  const handleChange = useCallback((field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.location.trim()) return;
    onSave(form);
  };

  if (!isOpen || !crop) return null;

  return (
    /* Overlay */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
      style={{ backgroundColor: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => { if (e.target === e.currentTarget && !isSaving) onCancel(); }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-modal-title"
    >
      {/* Panel */}
      <div
        className="relative w-full glass-card border border-dark-500 rounded-2xl shadow-glass animate-scale-in overflow-hidden"
        style={{ maxWidth: '480px' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-dark-600">
          <div className="flex items-center gap-2">
            <Leaf className="w-4 h-4 text-brand-green" />
            <h2 id="edit-modal-title" className="text-base font-bold text-gray-100">
              Editar Cultivo
            </h2>
          </div>
          {!isSaving && (
            <button
              onClick={onCancel}
              className="text-gray-500 hover:text-gray-300 transition-colors"
              aria-label="Cerrar"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Emoji picker */}
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wider">
              Icono del cultivo
            </label>
            <div className="flex flex-wrap gap-2">
              {EMOJI_OPTIONS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => handleChange('thumbnail', emoji)}
                  className={`w-10 h-10 rounded-lg text-xl flex items-center justify-center transition-all duration-150
                    ${form.thumbnail === emoji
                      ? 'bg-green-900 bg-opacity-50 border border-brand-green ring-1 ring-brand-green scale-110'
                      : 'bg-dark-700 border border-dark-500 hover:border-dark-400 hover:scale-105'
                    }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Nombre */}
          <div>
            <label htmlFor="edit-crop-name" className="block text-sm font-medium text-gray-300 mb-1.5">
              Nombre del cultivo <span className="text-red-400">*</span>
            </label>
            <input
              ref={firstInputRef}
              id="edit-crop-name"
              type="text"
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              required
              placeholder="Ej: Tomates Zona A"
              className="input-field"
            />
          </div>

          {/* Ubicación */}
          <div>
            <label htmlFor="edit-crop-location" className="block text-sm font-medium text-gray-300 mb-1.5">
              <MapPin className="w-3.5 h-3.5 inline mr-1 text-gray-500" />
              Ubicación <span className="text-red-400">*</span>
            </label>
            <input
              id="edit-crop-location"
              type="text"
              value={form.location}
              onChange={(e) => handleChange('location', e.target.value)}
              required
              placeholder="Ej: Invernadero B - Zona 2"
              className="input-field"
            />
          </div>

          {/* Cosecha esperada */}
          <div>
            <label htmlFor="edit-crop-harvest" className="block text-sm font-medium text-gray-300 mb-1.5">
              <Calendar className="w-3.5 h-3.5 inline mr-1 text-gray-500" />
              Cosecha esperada
            </label>
            <input
              id="edit-crop-harvest"
              type="date"
              value={form.expectedHarvest}
              onChange={(e) => handleChange('expectedHarvest', e.target.value)}
              className="input-field"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onCancel}
              disabled={isSaving}
              className="flex-1 btn-secondary py-2.5 text-sm disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSaving || !form.name.trim() || !form.location.trim()}
              className="flex-1 btn-primary flex items-center justify-center gap-2 py-2.5 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Guardando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Guardar cambios
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
