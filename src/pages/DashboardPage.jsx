import { useState, useCallback } from 'react';
import { Thermometer, Droplets, Leaf, Sun, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import StatCard from '../components/StatCard';
import ChartCard from '../components/ChartCard';
import CropCard from '../components/CropCard';
import DeleteCropModal from '../components/DeleteCropModal';
import EditCropModal from '../components/EditCropModal';
import { useSensorData } from '../hooks/useSensorData';
import { useCrops } from '../context/CropContext';
import { deleteCrop as apiDeleteCrop, updateCrop as apiUpdateCrop } from '../services/api';

const SENSOR_CARDS = [
  { key: 'temperature', label: 'Temperatura', icon: Thermometer },
  { key: 'humidity', label: 'Humedad Aire', icon: Droplets },
  { key: 'soilMoisture', label: 'Humedad Suelo', icon: Leaf },
  { key: 'light', label: 'Luminosidad', icon: Sun },
];

const CHART_KEYS = ['temperature', 'humidity', 'soilMoisture', 'light'];

export default function DashboardPage() {
  const { crops, activeCrop, updateCrop, removeCrop } = useCrops();
  const { readings, stats, loading, usingMock } = useSensorData(activeCrop?.id);
  const [refreshKey, setRefreshKey] = useState(0);

  // ── Estado de modales ──────────────────────────────────────────────────────
  const [cropToDelete, setCropToDelete] = useState(null);
  const [cropToEdit, setCropToEdit] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleRefresh = () => setRefreshKey((k) => k + 1);

  // ── Abrir modales ──────────────────────────────────────────────────────────
  const openDeleteModal = useCallback((crop) => setCropToDelete(crop), []);
  const openEditModal = useCallback((crop) => setCropToEdit(crop), []);

  // ─── handleDelete — DELETE /crops/:id ──────────────────────────────────────
  //
  // Usa apiDeleteCrop() de api.js (axios con JWT automático via interceptor).
  // El interceptor redirige a /login si el servidor devuelve 401.
  // ────────────────────────────────────────────────────────────────────────────
  const handleDelete = useCallback(async () => {
    if (!cropToDelete) return;
    setIsDeleting(true);

    try {
      // Petición real: DELETE ${VITE_API_URL}/crops/:id
      await apiDeleteCrop(cropToDelete.id);

      // Actualizar estado local tras confirmación del servidor
      removeCrop(cropToDelete.id);
      setCropToDelete(null);
    } catch (err) {
      console.error('[handleDelete] Error al eliminar cultivo:', err);
      // El interceptor de axios ya maneja el 401 redirigiendo al login
      // Para otros errores puedes mostrar un toast aquí
    } finally {
      setIsDeleting(false);
    }
  }, [cropToDelete, removeCrop]);

  // ─── handleEdit — PATCH /crops/:id ──────────────────────────────────────────
  //
  // Usa apiUpdateCrop() de api.js (axios con JWT automático via interceptor).
  // ────────────────────────────────────────────────────────────────────────────
  const handleEdit = useCallback(async (updatedFields) => {
    if (!cropToEdit) return;
    setIsSaving(true);

    try {
      // Petición real: PATCH ${VITE_API_URL}/crops/:id
      await apiUpdateCrop(cropToEdit.id, { id: cropToEdit.id, ...updatedFields });

      // Actualizar estado local optimisticamente
      updateCrop(cropToEdit.id, updatedFields);
      setCropToEdit(null);
    } catch (err) {
      console.error('[handleEdit] Error al actualizar cultivo:', err);
    } finally {
      setIsSaving(false);
    }
  }, [cropToEdit, updateCrop]);

  return (
    <>
      <div className="flex-1 p-4 md:p-6 space-y-6 animate-fade-in overflow-x-hidden">
        {/* Header row */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-xl font-bold text-gray-100">
              {activeCrop ? `📊 ${activeCrop.name}` : 'Selecciona un cultivo'}
            </h2>
            <p className="text-sm text-gray-500 mt-0.5">
              {activeCrop?.location || 'No hay cultivo activo'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {/* Mock data indicator */}
            {usingMock ? (
              <span className="flex items-center gap-1.5 text-xs text-brand-yellow bg-yellow-900 bg-opacity-30 border border-yellow-800 px-3 py-1.5 rounded-full">
                <WifiOff className="w-3 h-3" />
                Datos simulados
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-xs text-brand-green bg-green-900 bg-opacity-30 border border-green-800 px-3 py-1.5 rounded-full">
                <Wifi className="w-3 h-3" />
                Datos en vivo
              </span>
            )}
            <button
              onClick={handleRefresh}
              className="flex items-center gap-2 btn-secondary py-2 px-4 text-sm"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Actualizar
            </button>
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {SENSOR_CARDS.map(({ key, label, icon }) => {
            const s = stats?.[key];
            return (
              <StatCard
                key={key}
                label={label}
                value={s?.value ?? '—'}
                unit={s?.unit ?? ''}
                icon={icon}
                status={s?.status ?? 'optimal'}
                trendValue={s ? parseFloat((Math.random() * 4 - 2).toFixed(1)) : undefined}
                trend={s ? (Math.random() > 0.5 ? 'up' : 'down') : undefined}
              />
            );
          })}
        </div>

        {/* Main content: charts + crop list */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Charts grid */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Gráficas de Sensores</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              {CHART_KEYS.map((key) => (
                <ChartCard key={`${key}-${refreshKey}`} dataKey={key} data={readings} />
              ))}
            </div>
          </div>

          {/* Crop list sidebar */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Mis Cultivos</h3>
              <span className="text-xs text-brand-green bg-green-900 bg-opacity-30 px-2 py-0.5 rounded-full">
                {crops.length} activos
              </span>
            </div>
            <div className="space-y-3 max-h-[calc(100vh-18rem)] overflow-y-auto pr-1">
              {crops.map((crop) => (
                <CropCard
                  key={crop.id}
                  crop={crop}
                  onEdit={openEditModal}
                  onDelete={openDeleteModal}
                />
              ))}
              {crops.length === 0 && (
                <div className="glass-card p-8 text-center text-gray-500 text-sm">
                  <Leaf className="w-10 h-10 mx-auto mb-3 opacity-30" />
                  <p>No tienes cultivos registrados.</p>
                  <a href="/crops/new" className="text-brand-green hover:underline text-xs mt-2 block">
                    + Crear primer cultivo
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Modales ── */}
      <DeleteCropModal
        crop={cropToDelete}
        isOpen={!!cropToDelete}
        isDeleting={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => !isDeleting && setCropToDelete(null)}
      />

      <EditCropModal
        crop={cropToEdit}
        isOpen={!!cropToEdit}
        isSaving={isSaving}
        onSave={handleEdit}
        onCancel={() => !isSaving && setCropToEdit(null)}
      />
    </>
  );
}
