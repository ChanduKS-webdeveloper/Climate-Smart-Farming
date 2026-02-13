import React, { useEffect, useMemo, useState } from 'react';
import { Leaf, AlertTriangle, CalendarCheck } from 'lucide-react';
import { useLocationContext } from '../../auth/LocationContext';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import nodeApiClient from '../../services/nodeApiClient';

const CROP_HARVEST_MONTHS = {
  Rice: 6,
  Wheat: 4,
  Maize: 3,
  Vegetables: 2.5,
};

function NDVIVegetationIndex({ districts = [] }) {
  const { coords, loadingLocation, permissionDenied } = useLocationContext();

  const [series, setSeries] = useState([]);
  const [latest, setLatest] = useState(null);
  const [health, setHealth] = useState('');
  const [error, setError] = useState(null);
  const [crop, setCrop] = useState('Rice');

  useEffect(() => {
    if (loadingLocation || !coords || permissionDenied) return;

    const fetchNdvi = async () => {
      try {
        const res = await nodeApiClient.get('/ndvi/fetch', {
          params: {
            crop,
          },
        });
        const data = res.data || {};
        const s = data.series || [];
        const invalid = s.some((pt) => pt.ndvi < -1 || pt.ndvi > 1);
        if (invalid) {
          setError('Invalid NDVI value received.');
          setSeries([]);
          setLatest(null);
          setHealth('');
          return;
        }
        setSeries(s);
        setLatest(data.latest ?? (s.length ? s[s.length - 1].ndvi : null));
        setHealth(data.health || '');
        setError(null);
      } catch (err) {
        console.error('NDVI fetch failed:', err);
        setError('NDVI data unavailable right now.');
      }
    };

    fetchNdvi();
  }, [crop, coords, loadingLocation, permissionDenied]);

  const harvestDate = useMemo(() => {
    const months = CROP_HARVEST_MONTHS[crop];
    if (!months) return null;
    const baseDate = series.length ? new Date(series[0].date) : new Date();
    const d = new Date(baseDate);
    d.setMonth(d.getMonth() + months);
    return d;
  }, [crop, series]);

  const suddenDrop = useMemo(() => {
    if (series.length < 2) return false;
    const n = series.length;
    const diff = series[n - 1].ndvi - series[n - 2].ndvi;
    return diff <= -0.15;
  }, [series]);

  const isLocationLoading = loadingLocation && !coords && !permissionDenied;

  if (isLocationLoading) {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500 animate-pulse">
          <div className="h-4 w-40 bg-green-100 rounded mb-2" />
          <div className="h-3 w-64 bg-green-50 rounded" />
        </div>
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="h-64 bg-emerald-50 rounded-lg animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 flex items-center">
              <Leaf className="mr-3 h-7 w-7 text-green-600" />
              NDVI Crop Health
            </h2>
            <p className="text-gray-600 mt-2">
              Satellite-based vegetation index for monitoring crop vigor and stress over time.
            </p>
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-600 text-white text-xs sm:text-sm font-semibold shadow hover:bg-green-700"
            onClick={() => {
              const el = document.getElementById('karnataka-ndvi-map');
              if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            }}
          >
            <Leaf size={16} />
            <span>View NDVI Map</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 text-sm px-4 py-3 rounded-lg flex items-center gap-2">
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}

      {!error && (
        <div className="bg-gradient-to-r from-emerald-50 to-green-50 rounded-xl p-6 border border-green-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
            <div>
              <p className="text-xs font-semibold text-green-700 uppercase mb-1">Current NDVI Health</p>
              <p className="text-2xl font-bold text-green-900">
                {latest != null ? latest.toFixed(2) : '--'}{' '}
                <span className="ml-2 text-sm font-semibold text-green-700">{health || '—'}</span>
              </p>
            </div>
            <div className="flex items-center gap-3">
              <label className="text-xs font-medium text-gray-700">Crop type</label>
              <select
                className="rounded-full border border-green-400 bg-white px-3 py-1.5 text-xs text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                value={crop}
                onChange={(e) => setCrop(e.target.value)}
              >
                {Object.keys(CROP_HARVEST_MONTHS).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {harvestDate && (
                <div className="flex items-center gap-1 text-xs text-green-800 bg-white/70 px-3 py-1.5 rounded-full border border-green-200">
                  <CalendarCheck size={14} />
                  <span>
                    Est. harvest: {harvestDate.toLocaleDateString()}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="mt-2 h-64 bg-white rounded-lg border border-green-100 px-3 py-2">
            {series.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={series} margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} tickMargin={6} />
                  <YAxis domain={[-0.2, 1]} tick={{ fontSize: 10 }} tickMargin={4} />
                  <Tooltip contentStyle={{ fontSize: 12 }} />
                  <Line type="monotone" dataKey="ndvi" stroke="#16a34a" strokeWidth={2} dot={{ r: 2 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs text-green-400">
                NDVI series not available.
              </div>
            )}
          </div>

          {suddenDrop && (
            <div className="mt-4 flex items-center gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 px-3 py-2 rounded-lg">
              <AlertTriangle size={16} />
              <span>Sudden NDVI drop detected in recent days. Inspect for irrigation issues, pests, or disease.</span>
            </div>
          )}
        </div>
      )}

      {/* Karnataka NDVI map summary */}
      <div id="karnataka-ndvi-map" className="bg-white rounded-xl shadow-md p-6 border border-green-100">
        <h3 className="text-sm font-semibold text-gray-800 mb-3">Karnataka NDVI Map Overview</h3>
        <p className="text-xs text-gray-600 mb-4">
          Simplified view of vegetation condition across Karnataka. Darker green indicates healthy canopy, orange
          indicates moderate stress and red indicates high risk areas.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div className="rounded-lg p-3 bg-emerald-50 border border-emerald-200">
            <p className="font-semibold text-emerald-800 mb-1">Coastal &amp; Malnad</p>
            <p className="text-emerald-700">High greenery (coffee, arecanut, paddy).</p>
          </div>
          <div className="rounded-lg p-3 bg-lime-50 border border-lime-200">
            <p className="font-semibold text-lime-800 mb-1">South Interior</p>
            <p className="text-lime-700">Moderate to good NDVI in irrigated belts.</p>
          </div>
          <div className="rounded-lg p-3 bg-amber-50 border border-amber-200">
            <p className="font-semibold text-amber-800 mb-1">Central Dry Zone</p>
            <p className="text-amber-700">Moderate risk; watch for rainfall deficit.</p>
          </div>
          <div className="rounded-lg p-3 bg-rose-50 border border-rose-200">
            <p className="font-semibold text-rose-800 mb-1">North-Eastern Dry</p>
            <p className="text-rose-700">Higher risk of vegetation stress in drought years.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default NDVIVegetationIndex;
