import { createContext, useContext, useState, useCallback } from 'react';

const CropContext = createContext(null);

// Demo crops for when the backend is not available
const DEMO_CROPS = [
  {
    id: 'crop-001',
    name: 'Tomates Cherry',
    species: 'Solanum lycopersicum',
    location: 'Invernadero A - Zona 1',
    status: 'optimal',
    plantedAt: '2026-02-10',
    expectedHarvest: '2026-05-20',
    thumbnail: '🍅',
  },
  {
    id: 'crop-002',
    name: 'Lechuga Romana',
    species: 'Lactuca sativa',
    location: 'Invernadero B - Zona 2',
    status: 'warning',
    plantedAt: '2026-03-01',
    expectedHarvest: '2026-04-30',
    thumbnail: '🥬',
  },
  {
    id: 'crop-003',
    name: 'Pimientos Morrones',
    species: 'Capsicum annuum',
    location: 'Invernadero A - Zona 3',
    status: 'critical',
    plantedAt: '2026-01-15',
    expectedHarvest: '2026-06-10',
    thumbnail: '🫑',
  },
  {
    id: 'crop-004',
    name: 'Albahaca Genovesa',
    species: 'Ocimum basilicum',
    location: 'Invernadero C - Zona 1',
    status: 'optimal',
    plantedAt: '2026-03-20',
    expectedHarvest: '2026-05-01',
    thumbnail: '🌿',
  },
];

export function CropProvider({ children }) {
  const [crops, setCrops] = useState(DEMO_CROPS);
  const [activeCrop, setActiveCrop] = useState(DEMO_CROPS[0]);

  const addCrop = useCallback((crop) => {
    const newCrop = {
      ...crop,
      id: `crop-${Date.now()}`,
      status: 'optimal',
      thumbnail: '🌱',
    };
    setCrops((prev) => [newCrop, ...prev]);
    setActiveCrop(newCrop);
    return newCrop;
  }, []);

  const updateCropStatus = useCallback((cropId, status) => {
    setCrops((prev) =>
      prev.map((c) => (c.id === cropId ? { ...c, status } : c))
    );
  }, []);

  /**
   * updateCrop — Actualiza campos arbitrarios de un cultivo.
   * Equivale a PATCH /crops/:id en el backend.
   */
  const updateCrop = useCallback((cropId, fields) => {
    setCrops((prev) =>
      prev.map((c) => (c.id === cropId ? { ...c, ...fields } : c))
    );
    // Sincronizar activeCrop si es el que se editó
    setActiveCrop((prev) =>
      prev?.id === cropId ? { ...prev, ...fields } : prev
    );
  }, []);

  const removeCrop = useCallback((cropId) => {
    setCrops((prev) => {
      const remaining = prev.filter((c) => c.id !== cropId);
      if (activeCrop?.id === cropId) {
        setActiveCrop(remaining[0] || null);
      }
      return remaining;
    });
  }, [activeCrop]);

  return (
    <CropContext.Provider value={{ crops, activeCrop, setActiveCrop, addCrop, updateCropStatus, updateCrop, removeCrop }}>
      {children}
    </CropContext.Provider>
  );
}

export function useCrops() {
  const ctx = useContext(CropContext);
  if (!ctx) throw new Error('useCrops must be used within CropProvider');
  return ctx;
}
