import React, { useState, useEffect, useCallback } from 'react';
import { ThermometerSun, MapPin, Sprout, Info, CheckCircle, BarChart3, Globe, Zap, Plus, Trash2, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import apiClient from '../../services/apiClient';
import LocationDetector from '../common/LocationDetector';

const TODAY_STR = new Date().toISOString().slice(0, 10);
const GROWTH_STAGES = ['Sowing', 'Vegetative', 'Flowering', 'Grain Filling', 'Maturity'];
const STORAGE_KEY = 'farmer_gdd_watchlist';

function GDDHarvestProgress() {
  const [geoData, setGeoData] = useState(null);
  const [geoStatus, setGeoStatus] = useState('Detecting...');

  // Watchlist state: Array of { id, crop, plantingDate, growthStage, result, loading }
  const [watchlist, setWatchlist] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved).map(item => ({ ...item, loading: false }));
      } catch (e) { return []; }
    }
    return [];
  });

  const [form, setForm] = useState({
    crop: '',
    plantingDate: TODAY_STR,
    growthStage: 'Sowing'
  });

  const [globalLoading, setGlobalLoading] = useState(false);

  // Sync with LocalStorage
  useEffect(() => {
    const toSave = watchlist.map(({ loading, ...rest }) => rest);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  }, [watchlist]);

  const handleLocationResolved = (data, message, state) => {
    setGeoStatus(message);
    if (data && data.lat) {
      setGeoData(prev => ({ ...prev, ...data }));
      if (data.dominant_crops?.length > 0 && !form.crop) {
        setForm(prev => ({ ...prev, crop: data.dominant_crops[0] }));
      }
    }
  };

  const calculateSingleGdd = async (item, geo) => {
    const activeGeo = geo || geoData;
    if (!activeGeo?.lat) return null;

    try {
      const res = await apiClient.post('/v1/gdd/track', {
        lat: activeGeo.lat,
        lng: activeGeo.lng,
        crop_name: item.crop,
      });
      return res.data;
    } catch (err) {
      console.error(`GDD failed for ${item.crop}:`, err);
      return null;
    }
  };

  const addToWatchlist = async (e) => {
    e.preventDefault();
    if (!form.crop || !form.plantingDate || !geoData) return;

    const newItem = {
      id: Date.now(),
      crop: form.crop,
      plantingDate: form.plantingDate,
      growthStage: form.growthStage,
      loading: true,
      result: null
    };

    setWatchlist(prev => [newItem, ...prev]);

    const result = await calculateSingleGdd(newItem);
    setWatchlist(prev => prev.map(it =>
      it.id === newItem.id ? { ...it, result, loading: false } : it
    ));
  };

  const removeFromWatchlist = (id) => {
    setWatchlist(prev => prev.filter(it => it.id !== id));
  };

  const refreshAll = useCallback(async () => {
    if (!geoData?.lat || watchlist.length === 0) return;
    setGlobalLoading(true);

    const updated = await Promise.all(watchlist.map(async (item) => {
      const res = await calculateSingleGdd(item);
      return { ...item, result: res, loading: false };
    }));

    setWatchlist(updated);
    setGlobalLoading(false);
  }, [geoData, watchlist.length]);

  // Auto-refresh once on mount if we have a watchlist and geo
  useEffect(() => {
    if (geoData?.lat && watchlist.length > 0 && watchlist.every(it => !it.result)) {
      refreshAll();
    }
  }, [geoData, watchlist.length, refreshAll]);

  const availableCrops = geoData?.dominant_crops || [];

  return (
    <div className="space-y-4 max-w-7xl mx-auto pb-8">
      {/* Mini-Header */}
      <div className="bg-white rounded-2xl shadow-md p-4 border border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-amber-500 to-orange-600 rounded-lg shadow-md">
            <ThermometerSun className="text-white" size={20} />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-800 tracking-tight">Multi-Crop GDD Tracker</h2>
            <p className="text-[10px] text-amber-600 font-bold uppercase tracking-widest opacity-70">Watchlist Management</p>
          </div>
        </div>
        <div className="flex items-center gap-3 scale-90 md:scale-100 origin-right">
          <button
            onClick={refreshAll}
            disabled={globalLoading || !geoData}
            className="p-2 text-slate-400 hover:text-amber-500 transition-colors"
            title="Refresh All"
          >
            <RefreshCw className={globalLoading ? 'animate-spin' : ''} size={18} />
          </button>
          <LocationDetector onLocationResolved={handleLocationResolved} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* ADD NEW CROP SIDEBAR */}
        <div className="lg:col-span-1">
          <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl shadow-sm sticky top-4">
            <h3 className="text-[10px] font-black text-slate-400 mb-3 uppercase tracking-widest flex items-center gap-2">
              <Plus size={14} /> Add to Watchlist
            </h3>
            <form onSubmit={addToWatchlist} className="space-y-3">
              <div className="space-y-1">
                <label className="text-[9px] font-black text-slate-500 uppercase">Select Crop</label>
                <select
                  className="w-full bg-white border border-slate-200 rounded-lg px-2 py-2 text-xs font-bold outline-none focus:ring-2 focus:ring-amber-500/20"
                  value={form.crop}
                  onChange={e => setForm(prev => ({ ...prev, crop: e.target.value }))}
                >
                  <option value="">Choose Crop...</option>
                  {availableCrops.map(c => <option key={c} value={c}>{c}</option>)}
                  {!availableCrops.length && ['Paddy', 'Maize', 'Ragi', 'Tomato'].map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-black text-slate-500 uppercase">Sowing Date</label>
                <input
                  type="date"
                  className="w-full bg-white border border-slate-200 rounded-lg px-2 py-2 text-xs font-bold"
                  value={form.plantingDate}
                  onChange={e => setForm(prev => ({ ...prev, plantingDate: e.target.value }))}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-black text-slate-500 uppercase">Target Stage</label>
                <select
                  className="w-full bg-white border border-slate-200 rounded-lg px-2 py-2 text-xs font-bold"
                  value={form.growthStage}
                  onChange={e => setForm(prev => ({ ...prev, growthStage: e.target.value }))}
                >
                  {GROWTH_STAGES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <button
                type="submit"
                disabled={!geoData || !form.crop}
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-black text-[10px] uppercase tracking-widest transition-all active:scale-95 disabled:opacity-50 mt-2"
              >
                Start Tracking
              </button>
            </form>
          </div>
        </div>

        {/* WATCHLIST TILES */}
        <div className="lg:col-span-3 space-y-4">
          <AnimatePresence>
            {watchlist.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="bg-slate-50 border border-dashed border-slate-200 p-12 rounded-3xl text-center"
              >
                <Zap size={32} className="mx-auto text-slate-200 mb-3" />
                <p className="text-xs font-bold text-slate-400">Your GDD Watchlist is empty.</p>
                <p className="text-[10px] text-slate-400 mt-1">Add a crop from the sidebar to begin tracking seasonal growth.</p>
              </motion.div>
            ) : (
              watchlist.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-white border border-slate-200 rounded-2xl shadow-lg p-4 relative group"
                >
                  <button
                    onClick={() => removeFromWatchlist(item.id)}
                    className="absolute top-4 right-4 p-1.5 bg-slate-50 text-slate-300 hover:bg-red-50 hover:text-red-500 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 size={14} />
                  </button>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                    {/* Crop Label & Date */}
                    <div className="md:col-span-1">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-2 h-2 rounded-full bg-amber-500" />
                        <h4 className="text-sm font-black text-slate-800 uppercase">{item.crop}</h4>
                      </div>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Sowed: {item.plantingDate}</p>
                    </div>

                    {/* Compact Metrics */}
                    <div className="grid grid-cols-2 gap-2 md:col-span-1">
                      <div className="bg-amber-50/50 px-3 py-1.5 rounded-xl text-center">
                        <p className="text-[8px] font-black text-amber-600 uppercase">GDD</p>
                        <p className="text-sm font-black text-slate-800">{item.result ? item.result.gdd.cumulative_gdd.toFixed(0) : item.loading ? '...' : '--'}</p>
                      </div>
                      <div className="bg-emerald-50/50 px-3 py-1.5 rounded-xl text-center">
                        <p className="text-[8px] font-black text-emerald-600 uppercase">Progress</p>
                        <p className="text-sm font-black text-slate-800">{item.result ? item.result.progress.percent.toFixed(0) : item.loading ? '...' : '--'}%</p>
                      </div>
                    </div>

                    {/* Progress Bar & Inteligience Row */}
                    <div className="md:col-span-2 space-y-2">
                      <div className="flex justify-between items-center text-[9px] font-black uppercase text-slate-400">
                        <span>{item.growthStage} Phase</span>
                        {item.result && <span>T-Base: {item.result.crop.tbase_c}°C</span>}
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(100, item.result?.progress.percent || 0)}%` }}
                          className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full"
                        />
                      </div>
                      {item.result && (
                        <div className="flex gap-4 pt-1 border-t border-slate-50">
                          <div className="flex items-center gap-1.5">
                            <MapPin size={10} className="text-emerald-500" />
                            <span className="text-[8px] font-bold text-slate-500 uppercase">{geoData?.taluk || item.result.taluk} node</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Sprout size={10} className="text-amber-500" />
                            <span className="text-[8px] font-bold text-slate-500 uppercase">Target: {item.result.crop.gdd_threshold} Units</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default GDDHarvestProgress;
