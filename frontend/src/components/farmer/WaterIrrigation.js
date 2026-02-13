import React, { useState, useEffect, useMemo } from 'react';
import { Droplets, Activity, MapPin, Droplet, CheckCircle, Calendar, ExternalLink } from 'lucide-react';
import { useLocationContext } from '../../auth/LocationContext';
import axios from 'axios';

const CROPS = ['Rice', 'Maize', 'Ragi', 'Tomato', 'Cotton', 'Coffee', 'Arecanut', 'Sugarcane'];
const GROWTH_STAGES = ['Sowing', 'Vegetative', 'Flowering', 'Grain Filling', 'Maturity'];

function WaterIrrigation({ apiBaseUrl, districts = [] }) {
  const { resolvedLocation, loadingLocation } = useLocationContext();

  const [form, setForm] = useState({
    crop: 'Rice',
    stage: 'Sowing',
    district: '',
    gps: '',
  });

  // Auto-set district from GPS
  useEffect(() => {
    if (districts.length === 0 || loadingLocation) return;

    if (resolvedLocation?.district) {
      setForm(prev => ({ ...prev, district: resolvedLocation.district }));
      const lat = resolvedLocation.latitude || resolvedLocation.lat;
      const lng = resolvedLocation.longitude || resolvedLocation.lng;
      if (lat && lng) {
        setForm(prev => ({ ...prev, gps: `${lat.toFixed(4)}, ${lng.toFixed(4)}` }));
      }
    } else if (!form.district) {
      setForm(prev => ({ ...prev, district: districts[0] }));
    }
  }, [resolvedLocation, districts, loadingLocation, form.district]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);
  const [detectingGps, setDetectingGps] = useState(false);
  const [locStatus, setLocStatus] = useState('');

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setLocStatus('Geolocation not supported');
      return;
    }
    setDetectingGps(true);
    setLocStatus('Detecting...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setForm((prev) => ({ ...prev, gps: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}` }));
        setLocStatus('GPS Detected ✓');
        setDetectingGps(false);
        // Auto-run analysis after GPS detect
        setTimeout(() => triggerAnalysis(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`), 100);
      },
      () => {
        setDetectingGps(false);
        setLocStatus('GPS Failed');
      }
    );
  };

  const triggerAnalysis = async (customGps = null) => {
    if (!apiBaseUrl) return;
    setLoading(true);
    setError(null);
    try {
      const g = customGps || form.gps;
      const payload = {
        cropType: form.crop,
        growthStage: form.stage,
        district: form.district,
      };

      if (g) {
        const parts = g.split(',');
        payload.lat = parseFloat(parts[0]);
        payload.lon = parseFloat(parts[1]);
      }

      const res = await axios.post(`${apiBaseUrl}/irrigation/calculate`, payload, {
        withCredentials: true,
      });
      setData(res.data);
    } catch (err) {
      console.error('Irrigation API error', err);
      setError('Unable to fetch live data.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    triggerAnalysis();
  };

  const stats = useMemo(() => {
    if (!data) return null;
    return {
      weeklyNeed: data.weeklyRequirement || 0,
      last7: data.rainfall7Days || 0,
      forecast3: data.forecast3Days || 0,
      recommendation: data.recommendation || 'No recommendation available.'
    };
  }, [data]);

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6 animate-fade-in pb-10 bg-white shadow-xl rounded-3xl border border-slate-200">

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-xl shadow-lg">
            <Droplets className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Water & Irrigation</h1>
            <p className="text-xs text-blue-600 font-medium opacity-60">Smart Field Intelligence</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {locStatus && <span className="text-[10px] text-blue-600 font-bold px-2 py-0.5 bg-blue-50 rounded-full">{locStatus}</span>}
          <button
            onClick={handleDetectLocation}
            disabled={detectingGps}
            className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-xs font-bold transition-all shadow-md active:scale-95"
          >
            <MapPin size={16} />
            <span>{detectingGps ? 'Locating...' : 'Use GPS'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Left Column: Form (Simplified) */}
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl">
            <h3 className="text-sm font-bold text-slate-400 mb-4 flex items-center gap-2 uppercase tracking-widest">
              Field Selection
            </h3>

            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Crop Object</label>
                <select
                  value={form.crop}
                  onChange={(e) => handleChange('crop', e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-700 text-xs outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  {CROPS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Growth Stage</label>
                <select
                  value={form.stage}
                  onChange={(e) => handleChange('stage', e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-700 text-xs outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  {GROWTH_STAGES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">District Area</label>
                <select
                  value={form.district}
                  onChange={(e) => handleChange('district', e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-700 text-xs outline-none mb-2 focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="">Select District</option>
                  {districts.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>

              <button
                onClick={handleSubmit}
                disabled={loading}
                className="w-full mt-2 py-3 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold text-sm shadow-sm transition-all active:scale-[0.95] flex items-center justify-center gap-2"
              >
                {loading ? <Activity className="animate-spin" size={16} /> : <Activity size={16} className="text-blue-400" />}
                <span>{loading ? 'Analyzing' : 'Run Diagnostics'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Results & Dam Intel */}
        <div className="lg:col-span-9">
          {!data ? (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center bg-slate-50 border border-slate-100 rounded-2xl p-8 text-center">
              <div className="p-6 bg-blue-50 rounded-full mb-4">
                <Activity size={48} className="text-blue-100" />
              </div>
              <h3 className="text-xl font-bold text-slate-400 mb-2">Location Required</h3>
              <p className="text-slate-300 text-sm max-w-xs font-medium">Use the GPS button or select your district to generate automated irrigation schedules and dam release insights.</p>
            </div>
          ) : (
            <div className="space-y-6 animate-slide-up">

              {/* Advisory Card */}
              <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-6 rounded-2xl shadow-xl relative overflow-hidden text-white">
                <div className="absolute top-0 right-0 p-8 opacity-10">
                  <Droplet size={120} />
                </div>
                <h4 className="text-[10px] font-black uppercase text-blue-200 tracking-widest mb-4 flex items-center gap-2">
                  <Droplet size={14} /> Active Smart Advisory
                </h4>
                <p className="text-lg leading-relaxed font-bold">
                  {stats?.recommendation}
                </p>
                <div className="mt-4 flex gap-4">
                  <div className="bg-white/10 px-3 py-2 rounded-lg border border-white/10 backdrop-blur-sm">
                    <span className="text-[9px] text-white/60 block uppercase font-bold">Weekly Demand</span>
                    <span className="text-white font-black text-lg">{stats?.weeklyNeed} mm</span>
                  </div>
                  <div className="bg-white/10 px-3 py-2 rounded-lg border border-white/10 backdrop-blur-sm">
                    <span className="text-[9px] text-white/60 block uppercase font-bold">Expected Rain</span>
                    <span className="text-white font-black text-lg">{stats?.forecast3} mm</span>
                  </div>
                </div>
              </div>

              {/* Dam Intel Panel (Redesigned) */}
              {data.nearestDam && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h4 className="text-slate-800 font-bold text-lg">{data.nearestDam.name}</h4>
                        <p className="text-[10px] text-blue-600 font-bold uppercase tracking-wider">Water Source Status</p>
                      </div>
                      <div className={`px-2 py-1 rounded text-[10px] font-black uppercase ${data.nearestDam.status === 'good' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                        {data.nearestDam.status}
                      </div>
                    </div>
                    <div className="relative h-2 bg-slate-100 rounded-full mb-2">
                      <div
                        className={`absolute inset-y-0 left-0 rounded-full transition-all duration-1000 ${data.nearestDam.water_level > 50 ? 'bg-blue-600 shadow-[0_0_10px_rgba(37,99,235,0.4)]' : 'bg-amber-500'}`}
                        style={{ width: `${data.nearestDam.water_level}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-400 font-bold">
                      <span>STORAGE LEVEL: {data.nearestDam.water_level}%</span>
                      <span>CAPACITY: {data.nearestDam.capacity} TMC</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-2xl flex flex-col justify-center">
                      <div className="flex items-center gap-2 text-indigo-600 mb-1">
                        <Calendar size={14} />
                        <span className="text-[10px] font-black uppercase">Last Release</span>
                      </div>
                      <p className="text-slate-700 font-black text-sm">{data.nearestDam.last_release || 'N/A'}</p>
                    </div>
                    <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl flex flex-col justify-center">
                      <div className="flex items-center gap-2 text-emerald-600 mb-1">
                        <Calendar size={14} />
                        <span className="text-[10px] font-black uppercase">Next Release</span>
                      </div>
                      <p className="text-slate-700 font-black text-sm tracking-tight">{data.nearestDam.next_release || 'SCHEDULED'}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* GOVT HYPERLINKS (FIXED) */}
              <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl">
                <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-4">Official Irrigation Support</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <a
                    href="https://pmksy.gov.in/"
                    target="_blank"
                    rel="noreferrer noopener"
                    className="flex items-center justify-between p-3 bg-white hover:bg-slate-50 rounded-xl border border-slate-200 transition-all group shadow-sm"
                  >
                    <span className="text-slate-700 text-xs font-bold">PMKSY Portal</span>
                    <ExternalLink size={14} className="text-slate-300 group-hover:text-blue-600 transition-all" />
                  </a>
                  <a
                    href="https://raitamitra.karnataka.gov.in/info-3/Krishi+Bhagya/kn"
                    target="_blank"
                    rel="noreferrer noopener"
                    className="flex items-center justify-between p-3 bg-white hover:bg-slate-50 rounded-xl border border-slate-200 transition-all group shadow-sm"
                  >
                    <span className="text-slate-700 text-xs font-bold">Krishi Bhagya Scheme</span>
                    <ExternalLink size={14} className="text-slate-300 group-hover:text-blue-600 transition-all" />
                  </a>
                </div>
              </div>

            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-center text-red-600 text-[10px] font-black uppercase tracking-widest">
          {error}
        </div>
      )}
    </div>
  );
}

export default WaterIrrigation;
