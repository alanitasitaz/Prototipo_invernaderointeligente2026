import { useEffect, useRef } from 'react';
import { Trash2, AlertTriangle, X } from 'lucide-react';

/**
 * DeleteCropModal — Confirmación de eliminación de cultivo.
 *
 * Props:
 *   crop       — El objeto cultivo a eliminar (puede ser null)
 *   isOpen     — Controla visibilidad
 *   isDeleting — Estado de carga mientras se ejecuta la petición
 *   onConfirm  — Callback al confirmar (ejecuta handleDelete)
 *   onCancel   — Callback al cancelar / cerrar
 */
export default function DeleteCropModal({ crop, isOpen, isDeleting, onConfirm, onCancel }) {
  const cancelBtnRef = useRef(null);

  // Focus trap: enfocar el botón Cancelar al abrir
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => cancelBtnRef.current?.focus(), 50);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Cerrar con Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape' && !isDeleting) onCancel(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isDeleting, onCancel]);

  if (!isOpen || !crop) return null;

  return (
    /* Overlay */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
      style={{ backgroundColor: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => { if (e.target === e.currentTarget && !isDeleting) onCancel(); }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      {/* Panel */}
      <div
        className="relative w-full max-w-md glass-card border border-dark-500 rounded-2xl p-6 shadow-glass animate-scale-in"
        style={{ maxWidth: '420px' }}
      >
        {/* Close button */}
        {!isDeleting && (
          <button
            onClick={onCancel}
            className="absolute top-4 right-4 text-gray-500 hover:text-gray-300 transition-colors"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Icon */}
        <div className="flex justify-center mb-5">
          <div className="w-16 h-16 rounded-full flex items-center justify-center"
            style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)' }}>
            <AlertTriangle className="w-8 h-8 text-red-400" />
          </div>
        </div>

        {/* Content */}
        <div className="text-center mb-6">
          <h2 id="delete-modal-title" className="text-lg font-bold text-gray-100 mb-2">
            ¿Eliminar cultivo?
          </h2>
          <p className="text-sm text-gray-400 leading-relaxed">
            Estás a punto de eliminar{' '}
            <span className="font-semibold text-gray-200">"{crop.name}"</span>.
            Esta acción{' '}
            <span className="text-red-400 font-medium">no se puede deshacer</span>{' '}
            y todos los datos asociados se perderán.
          </p>
        </div>

        {/* Crop mini-preview */}
        <div className="flex items-center gap-3 bg-dark-700 border border-dark-500 rounded-xl px-4 py-3 mb-6">
          <span className="text-2xl">{crop.thumbnail || '🌱'}</span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-200 truncate">{crop.name}</p>
            <p className="text-xs text-gray-500 truncate">{crop.location}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            ref={cancelBtnRef}
            onClick={onCancel}
            disabled={isDeleting}
            className="flex-1 btn-secondary py-2.5 text-sm disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            disabled={isDeleting}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all duration-200
              bg-red-600 hover:bg-red-500 text-white disabled:opacity-60 disabled:cursor-not-allowed
              focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-dark-800"
          >
            {isDeleting ? (
              <>
                <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                Eliminando...
              </>
            ) : (
              <>
                <Trash2 className="w-4 h-4" />
                Sí, eliminar
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
