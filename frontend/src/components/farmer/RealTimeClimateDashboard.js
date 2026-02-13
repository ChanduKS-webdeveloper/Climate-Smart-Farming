import React, { useCallback, useEffect, useState } from 'react';
import { Activity, ThermometerSun, Droplets, Wind, Cloud, Gauge, SunMedium, MapPin, Crosshair } from 'lucide-react';
import nodeApiClient from '../../services/nodeApiClient';
import apiClient from '../../services/apiClient';
import { useLocationContext } from '../../auth/LocationContext';

const POLL_MS = 12000; // 12 seconds

function RealTimeClimateDashboard() {
  const { coords, resolvedLocation, loadingLocation, locationError, permissionDenied, refreshLocation } =
    useLocationContext();

  const [data, setData] = useState(null);
  const [rainSummary, setRainSummary] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchClimate = useCallback(async () => {
    if (!coords || permissionDenied) {
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const params = { lat: coords.lat, lon: coords.lng };

      const [climateRes, rainfallRes] = await Promise.all([
        nodeApiClient.get('/climate/get', { params }),
        apiClient
          .post('/v1/rainfall/annual', { lat: coords.lat, lng: coords.lng })
          .then((res) => ({ ok: true, data: res.data }))
          .catch((err) => ({ ok: false, error: err })),
      ]);

      setData(climateRes.data);

      if (rainfallRes.ok) {
        setRainSummary(rainfallRes.data || null);
      } else if (
        rainfallRes.error?.response?.data?.error === 'Location outside service area'
      ) {
        setRainSummary(null);
        setError('Location outside service area – rainfall insights are shown only for Karnataka.');
      } else {
        setRainSummary(null);
      }
    } catch (err) {
      setError('Live data unavailable. Retrying…');
    } finally {
      setLoading(false);
    }
  }, [coords, permissionDenied]);

  useEffect(() => {
    if (!coords || permissionDenied) return;

    fetchClimate();
    const id = setInterval(fetchClimate, POLL_MS);
    return () => clearInterval(id);
  }, [fetchClimate, coords, permissionDenied]);

  const cards = [
    {
      label: 'Temperature',
      value: data?.temperature != null ? `${data.temperature.toFixed(1)} °C` : '-- °C',
      color: 'from-blue-500 to-blue-600',
      icon: ThermometerSun,
    },
    {
      label: 'Relative Humidity',
      value: data?.humidity != null ? `${data.humidity.toFixed(0)} %` : '-- %',
      color: 'from-emerald-500 to-emerald-600',
      icon: Droplets,
    },
    {
      label: 'CO Level',
      value: data?.co2 != null ? `${data.co2.toFixed(0)} ppm` : '-- ppm',
      color: 'from-slate-500 to-slate-600',
      icon: Gauge,
    },
    {
      label: 'Rainfall Today',
      value: data?.rainfallToday != null ? `${data.rainfallToday.toFixed(1)} mm` : '-- mm',
      color: 'from-cyan-500 to-cyan-600',
      icon: Droplets,
    },
    {
      label: 'Annual Rainfall',
      value:
        rainSummary?.cumulative_mm != null ? `${rainSummary.cumulative_mm.toFixed(0)} mm` : '-- mm',
      color: 'from-sky-500 to-sky-600',
      icon: Cloud,
    },
    {
      label: 'Wind Speed',
      value: data?.windSpeed != null ? `${data.windSpeed.toFixed(1)} km/h` : '-- km/h',
      color: 'from-indigo-500 to-indigo-600',
      icon: Wind,
    },
    {
      label: 'Solar Radiation',
      value: data?.solarRadiation != null ? `${data.solarRadiation.toFixed(0)} W/m²` : '-- W/m²',
      color: 'from-amber-500 to-amber-600',
      icon: SunMedium,
    },
    {
      label: 'Cloud Cover',
      value: data?.cloudCover != null ? `${data.cloudCover.toFixed(0)} %` : '-- %',
      color: 'from-purple-500 to-purple-600',
      icon: Cloud,
    },
  ];

  const shortForecast = data?.forecast?.shortTerm || [];
  const extendedForecast = data?.forecast?.extended || [];
  const alerts = data?.alerts || [];

  const usingCoords = !!coords && !permissionDenied;
  const locationParts = [];
  if (resolvedLocation?.taluk) locationParts.push(resolvedLocation.taluk);
  if (resolvedLocation?.district) locationParts.push(resolvedLocation.district);
  if (resolvedLocation?.agro_climatic_zone) locationParts.push(resolvedLocation.agro_climatic_zone);

  const locationLabel =
    locationParts.length > 0
      ? locationParts.join(' • ')
      : usingCoords
      ? 'GPS location in Karnataka'
      : 'Waiting for GPS location';

  let locationStatusText = '';
  if (loadingLocation && !coords) {
    locationStatusText = 'Detecting your farm location…';
  } else if (permissionDenied) {
    locationStatusText = 'Location access denied. Enable GPS to see live climate insights.';
  } else if (locationError) {
    locationStatusText = locationError;
  } else if (usingCoords) {
    locationStatusText = 'Using your GPS coordinates for live climate data.';
  } else {
    locationStatusText = 'Waiting for GPS fix…';
  }

  const showSkeletonCards = loadingLocation && !coords && !data;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-cyan-500">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center">
            <Activity className="mr-3 h-7 w-7 text-cyan-600" />
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Real-Time Climate Dashboard</h2>
              <p className="text-sm text-gray-600">
                Live temperature, rainfall, humidity and wind based purely on your GPS location in Karnataka.
              </p>
              <p className="mt-1 text-xs text-gray-500 flex items-center gap-1">
                <MapPin size={14} className="text-cyan-600" />
                <span>{locationLabel}</span>
                {usingCoords && coords && (
                  <span className="text-[11px] text-gray-400">
                    ({coords.lat.toFixed(3)}, {coords.lng.toFixed(3)})
                  </span>
                )}
              </p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <p className="text-[11px] text-gray-500">
              {data?.timestamp
                ? `Last updated: ${new Date(data.timestamp).toLocaleTimeString()}`
                : 'Waiting for GPS location to start live updates…'}
            </p>
            <button
              type="button"
              onClick={refreshLocation}
              disabled={loadingLocation}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-cyan-500 text-cyan-700 hover:bg-cyan-50 disabled:opacity-60"
            >
              <Crosshair size={13} />
              <span>{loadingLocation ? 'Detecting…' : 'Refresh GPS'}</span>
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-gray-600 flex items-center gap-1">
            <Crosshair size={13} className="text-cyan-600" />
            <span>{locationStatusText}</span>
          </p>
          {locationError && !permissionDenied && (
            <p className="text-xs text-red-600">{locationError}</p>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 text-sm px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {showSkeletonCards ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
            >
              <div className="h-1.5 bg-slate-200" />
              <div className="p-4 animate-pulse space-y-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="h-3 w-20 bg-slate-200 rounded" />
                  <div className="w-8 h-8 rounded-lg bg-slate-200" />
                </div>
                <div className="h-6 w-24 bg-slate-200 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map(({ label, value, color, icon: Icon }, idx) => (
            <div
              key={idx}
              className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
            >
              <div className={`h-1.5 bg-gradient-to-r ${color}`} />
              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">{label}</p>
                  <div className={`w-8 h-8 rounded-lg bg-gradient-to-r ${color} flex items-center justify-center`}>
                    <Icon className="text-white" size={18} />
                  </div>
                </div>
                <p className="text-xl font-bold text-gray-900">{value}</p>
                {label === 'Annual Rainfall' && rainSummary?.deviation_pct != null && (
                  <p className="mt-1 text-xs text-gray-500">
                    {Math.abs(rainSummary.deviation_pct).toFixed(1)}%{' '}
                    {rainSummary.deviation_pct >= 0 ? 'Surplus' : 'Deficit'} vs 10-year normal
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {loading && (
        <p className="text-xs text-gray-400">Refreshing climate data…</p>
      )}

      {/* Short-term forecast */}
      {shortForecast.length > 0 && (
        <div className="bg-white rounded-xl shadow-md p-5 border border-cyan-100">
          <h3 className="text-sm font-semibold text-gray-800 mb-3">3-Day Forecast (Temperature & Rain)</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            {shortForecast.map((day) => (
              <div key={day.date} className="rounded-lg border border-gray-100 p-3 bg-cyan-50/40">
                <p className="font-semibold text-gray-800 mb-1">{day.date}</p>
                <p className="text-gray-600">
                  Max {day.tMax != null ? `${day.tMax.toFixed(1)}°C` : '--'} / Min{' '}
                  {day.tMin != null ? `${day.tMin.toFixed(1)}°C` : '--'}
                </p>
                <p className="text-gray-600">
                  Rain: {day.precipitation != null ? `${day.precipitation.toFixed(1)} mm` : '--'}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Extended outlook */}
      {extendedForecast.length > 0 && (
        <div className="bg-white rounded-xl shadow-md p-5 border border-cyan-50">
          <h3 className="text-sm font-semibold text-gray-800 mb-3">7-Day Outlook (Extended)</h3>
          <div className="overflow-x-auto -mx-3 px-3">
            <table className="min-w-full text-xs">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="py-1 pr-4">Date</th>
                  <th className="py-1 pr-4">Max °C</th>
                  <th className="py-1 pr-4">Min °C</th>
                  <th className="py-1 pr-4">Rain (mm)</th>
                  <th className="py-1">Max Wind (km/h)</th>
                </tr>
              </thead>
              <tbody>
                {extendedForecast.map((day) => (
                  <tr key={day.date} className="border-b last:border-0">
                    <td className="py-1 pr-4 text-gray-700">{day.date}</td>
                    <td className="py-1 pr-4">{day.tMax != null ? day.tMax.toFixed(1) : '--'}</td>
                    <td className="py-1 pr-4">{day.tMin != null ? day.tMin.toFixed(1) : '--'}</td>
                    <td className="py-1 pr-4">
                      {day.precipitation != null ? day.precipitation.toFixed(1) : '--'}
                    </td>
                    <td className="py-1">
                      {day.windMax != null ? day.windMax.toFixed(1) : '--'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Extreme weather alerts */}
      {alerts.length > 0 && (
        <div className="bg-white rounded-xl shadow-md p-5 border border-amber-100">
          <h3 className="text-sm font-semibold text-gray-800 mb-3">Extreme Weather Alerts</h3>
          <div className="flex flex-wrap gap-2">
            {alerts.map((a, idx) => (
              <span
                key={idx}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium ${
                  a.severity === 'high'
                    ? 'bg-red-50 text-red-700 border border-red-200'
                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                }`}
              >
                <Cloud size={13} className="text-current" />
                {a.message}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default RealTimeClimateDashboard;
