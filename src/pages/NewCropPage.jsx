import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCrops } from '../context/CropContext';
import { searchCrops } from '../services/api';
import {
  Search, Leaf, MapPin, Calendar, Thermometer, Droplets, Sun,
  CheckCircle2, Loader2, ChevronDown, X
} from 'lucide-react';

// Demo results when backend is offline
const DEMO_SPECIES = [
  { id: 's1', name: 'Tomate Cherry', scientificName: 'Solanum lycopersicum', category: 'Hortaliza', optimalTemp: '18-25°C', optimalHumidity: '60-80%' },
  { id: 's2', name: 'Lechuga Romana', scientificName: 'Lactuca sativa', category: 'Hortaliza', optimalTemp: '13-21°C', optimalHumidity: '60-70%' },
  { id: 's3', name: 'Pimentón Rojo', scientificName: 'Capsicum annuum', category: 'Hortaliza', optimalTemp: '20-30°C', optimalHumidity: '70-90%' },
  { id: 's4', name: 'Albahaca Genovesa', scientificName: 'Ocimum basilicum', category: 'Aromática', optimalTemp: '18-30°C', optimalHumidity: '40-60%' },
  { id: 's5', name: 'Fresa', scientificName: 'Fragaria × ananassa', category: 'Fruta', optimalTemp: '15-26°C', optimalHumidity: '60-80%' },
  { id: 's6', name: 'Pepino', scientificName: 'Cucumis sativus', category: 'Hortaliza', optimalTemp: '22-32°C', optimalHumidity: '70-90%' },
  { id: 's7', name: 'Cilantro', scientificName: 'Coriandrum sativum', category: 'Aromática', optimalTemp: '17-27°C', optimalHumidity: '50-60%' },
  { id: 's8', name: 'Espinaca', scientificName: 'Spinacia oleracea', category: 'Hortaliza', optimalTemp: '10-21°C', optimalHumidity: '60-70%' },
];

export default function NewCropPage() {
  const navigate = useNavigate();
  const { addCrop } = useCrops();

  // Form state
  const [cropName, setCropName] = useState('');
  const [selectedSpecies, setSelectedSpecies] = useState(null);
  const [location, setLocation] = useState('');
  const [plantedAt, setPlantedAt] = useState(new Date().toISOString().split('T')[0]);
  const [expectedHarvest, setExpectedHarvest] = useState('');
  const [tempMin, setTempMin] = useState('');
  const [tempMax, setTempMax] = useState('');
  const [humidityMin, setHumidityMin] = useState('');
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Autocomplete state
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);
  const searchTimeout = useRef(null);

  const fetchSuggestions = useCallback(async (q) => {
    if (!q || q.length < 2) { setSuggestions([]); setShowDropdown(false); return; }
    setLoadingSuggestions(true);
    try {
      const res = await searchCrops(q);
      const results = res.data?.results || res.data || [];
      setSuggestions(results.length ? results : DEMO_SPECIES.filter((s) => s.name.toLowerCase().includes(q.toLowerCase())));
    } catch {
      // Use demo data
      setSuggestions(DEMO_SPECIES.filter((s) =>
        s.name.toLowerCase().includes(q.toLowerCase()) ||
        s.scientificName.toLowerCase().includes(q.toLowerCase())
      ));
    } finally {
      setLoadingSuggestions(false);
      setShowDropdown(true);
    }
  }, []);

  const handleQueryChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    if (!cropName) setCropName(val);
    clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => fetchSuggestions(val), 300);
  };

  const selectSpecies = (species) => {
    setSelectedSpecies(species);
    setQuery(species.name);
    setCropName(species.name);
    setTempMin(species.optimalTemp?.split('-')[0]?.replace('°C', '') || '');
    setTempMax(species.optimalTemp?.split('-')[1]?.replace('°C', '') || '');
    setHumidityMin(species.optimalHumidity?.split('-')[0]?.replace('%', '') || '');
    setShowDropdown(false);
  };

  // Close dropdown on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setShowDropdown(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      // Obtenemos el token que el usuario recibió al hacer Login
      const token = localStorage.getItem('token');

      const response = await fetch('http://localhost:5678/webhook/greenhouse/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` // <--- LA LLAVE VIP PARA PASAR EL NODO JWT
        },
        body: JSON.stringify({
          name: cropName,
          location: location,
          plantation_type: selectedSpecies?.scientificName || query,
          // METEMOS LAS FECHAS Y LOS UMBRALES JUNTOS EN EL JSON
          params_json: JSON.stringify({
            tempMin,
            tempMax,
            humidityMin,
            plantedAt,           // Fecha de siembra
            expectedHarvest      // Cosecha esperada
          }),
        })
      });

      if (response.ok) {
        // Actualizamos la pantalla de React
        addCrop({
          name: cropName,
          species: selectedSpecies?.scientificName || query,
          location,
          plantedAt,
          expectedHarvest,
          thresholds: { tempMin, tempMax, humidityMin },
        });
        setSuccess(true);
        setTimeout(() => navigate('/dashboard'), 1800);
      } else {
        alert("El servidor rechazó la petición. ¿Tu sesión expiró?");
      }
    } catch (error) {
      console.error("Fallo la conexión con n8n:", error);
      alert("Error de conexión. Revisa la consola.");
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="text-center animate-fade-in">
          <div className="w-20 h-20 bg-green-900 bg-opacity-30 border border-green-800 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-brand-green" />
          </div>
          <h2 className="text-2xl font-bold text-gray-100 mb-2">¡Cultivo creado!</h2>
          <p className="text-gray-400">Redirigiendo al dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-4 md:p-6 max-w-3xl mx-auto w-full animate-fade-in">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-100">Nuevo Cultivo</h2>
        <p className="text-gray-500 text-sm mt-1">Registra un nuevo cultivo en tu invernadero</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Species autocomplete */}
        <div className="glass-card p-6 space-y-5">
          <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider flex items-center gap-2">
            <Leaf className="w-4 h-4 text-brand-green" />
            Información del Cultivo
          </h3>

          {/* Autocomplete */}
          <div ref={dropdownRef} className="relative">
            <label htmlFor="crop-species-search" className="block text-sm font-medium text-gray-300 mb-2">
              Especie / Cultivo <span className="text-brand-red">*</span>
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                id="crop-species-search"
                type="text"
                value={query}
                onChange={handleQueryChange}
                onFocus={() => query.length >= 2 && setShowDropdown(true)}
                placeholder="Buscar especie (ej: Tomate, Lechuga...)"
                className="input-field pl-10 pr-10"
                autoComplete="off"
                required
              />
              {loadingSuggestions && (
                <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-green animate-spin" />
              )}
              {query && !loadingSuggestions && (
                <button
                  type="button"
                  onClick={() => { setQuery(''); setSelectedSpecies(null); setSuggestions([]); setShowDropdown(false); }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Dropdown */}
            {showDropdown && suggestions.length > 0 && (
              <div className="absolute z-20 mt-1 w-full bg-dark-700 border border-dark-500 rounded-xl shadow-glass overflow-hidden animate-fade-in">
                {suggestions.slice(0, 6).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => selectSpecies(s)}
                    className="w-full text-left px-4 py-3 hover:bg-dark-600 transition-colors border-b border-dark-600 last:border-0"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-gray-100">{s.name}</p>
                        <p className="text-xs text-gray-500 italic">{s.scientificName}</p>
                      </div>
                      <span className="text-xs bg-dark-600 text-gray-400 px-2 py-0.5 rounded-full">{s.category}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Selected species info */}
          {selectedSpecies && (
            <div className="bg-green-900 bg-opacity-20 border border-green-800 rounded-xl p-4 animate-fade-in">
              <p className="text-xs font-semibold text-brand-green mb-2">✓ Especie seleccionada — parámetros rellenados automáticamente</p>
              <div className="grid grid-cols-3 gap-3 text-xs text-gray-400">
                <div><span className="text-gray-500">Temp. óptima</span><br /><span className="text-gray-200 font-medium">{selectedSpecies.optimalTemp}</span></div>
                <div><span className="text-gray-500">Humedad óptima</span><br /><span className="text-gray-200 font-medium">{selectedSpecies.optimalHumidity}</span></div>
                <div><span className="text-gray-500">Categoría</span><br /><span className="text-gray-200 font-medium">{selectedSpecies.category}</span></div>
              </div>
            </div>
          )}

          {/* Crop name */}
          <div>
            <label htmlFor="crop-name" className="block text-sm font-medium text-gray-300 mb-2">
              Nombre del cultivo <span className="text-brand-red">*</span>
            </label>
            <input
              id="crop-name"
              type="text"
              value={cropName}
              onChange={(e) => setCropName(e.target.value)}
              required
              placeholder="Ej: Tomates Zona A"
              className="input-field"
            />
          </div>
        </div>

        {/* Location & Dates */}
        <div className="glass-card p-6 space-y-5">
          <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider flex items-center gap-2">
            <MapPin className="w-4 h-4 text-brand-yellow" />
            Ubicación y Fechas
          </h3>

          <div>
            <label htmlFor="crop-location" className="block text-sm font-medium text-gray-300 mb-2">
              Ubicación en el invernadero <span className="text-brand-red">*</span>
            </label>
            <input
              id="crop-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
              placeholder="Ej: Invernadero A - Zona 2"
              className="input-field"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="crop-planted" className="block text-sm font-medium text-gray-300 mb-2">
                <Calendar className="w-3.5 h-3.5 inline mr-1" />
                Fecha de siembra
              </label>
              <input
                id="crop-planted"
                type="date"
                value={plantedAt}
                onChange={(e) => setPlantedAt(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="crop-harvest" className="block text-sm font-medium text-gray-300 mb-2">
                <Calendar className="w-3.5 h-3.5 inline mr-1" />
                Cosecha esperada
              </label>
              <input
                id="crop-harvest"
                type="date"
                value={expectedHarvest}
                onChange={(e) => setExpectedHarvest(e.target.value)}
                className="input-field"
              />
            </div>
          </div>
        </div>

        {/* Sensor Thresholds */}
        <div className="glass-card p-6 space-y-5">
          <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider flex items-center gap-2">
            <Thermometer className="w-4 h-4 text-brand-red" />
            Umbrales de Alerta
          </h3>
          <p className="text-xs text-gray-500">Los valores se pre-llenan al seleccionar una especie. Puedes ajustarlos.</p>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="temp-min" className="block text-sm font-medium text-gray-300 mb-2">
                <Thermometer className="w-3 h-3 inline mr-1 text-brand-red" />
                Temp. Mín (°C)
              </label>
              <input
                id="temp-min"
                type="number"
                value={tempMin}
                onChange={(e) => setTempMin(e.target.value)}
                placeholder="18"
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="temp-max" className="block text-sm font-medium text-gray-300 mb-2">
                <Thermometer className="w-3 h-3 inline mr-1 text-brand-red" />
                Temp. Máx (°C)
              </label>
              <input
                id="temp-max"
                type="number"
                value={tempMax}
                onChange={(e) => setTempMax(e.target.value)}
                placeholder="28"
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="humidity-min" className="block text-sm font-medium text-gray-300 mb-2">
                <Droplets className="w-3 h-3 inline mr-1 text-blue-400" />
                Humedad Mín (%)
              </label>
              <input
                id="humidity-min"
                type="number"
                value={humidityMin}
                onChange={(e) => setHumidityMin(e.target.value)}
                placeholder="60"
                className="input-field"
              />
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex items-center gap-4 pb-8">
          <button type="submit" disabled={submitting} className="btn-primary flex-1 flex items-center justify-center gap-2">
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Creando cultivo...
              </>
            ) : (
              <>
                <Leaf className="w-4 h-4" />
                Crear Cultivo
              </>
            )}
          </button>
          <button type="button" onClick={() => navigate('/dashboard')} className="btn-secondary">
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
