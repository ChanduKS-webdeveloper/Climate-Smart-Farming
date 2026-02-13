import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Sprout, Activity, TrendingUp, Droplet, Layout, Zap } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import apiClient from '../../services/apiClient';
import { useLocationContext } from '../../auth/LocationContext';

const CROPS = ['Paddy', 'Ragi', 'Maize', 'Sugarcane', 'Cotton', 'Groundnut', 'Sunflower', 'Arecanut', 'Coffee', 'Jowar'];

function YieldInputForm() {
  const { resolvedLocation, loadingLocation } = useLocationContext();

  const [form, setForm] = useState({
    crop: 'Paddy',
    sowingDate: '',
    landSize: '1',
    n: '80',
    p: '40',
    k: '40'
  });

  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);
  const [result, setResult] = useState(null);

  const handleChange = (field, val) => {
    setForm(prev => ({ ...prev, [field]: val }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError(null);

    if (!form.sowingDate) {
      setServerError('Sowing date required.');
      return;
    }

    const payload = {
      lat: resolvedLocation?.latitude ?? null,
      lng: resolvedLocation?.longitude ?? null,
      crop_name: form.crop,
      variety: 'Improved Local', // Simplified default
      sowing_date: form.sowingDate,
      npk: {
        n: parseFloat(form.n || '0'),
        p: parseFloat(form.p || '0'),
        k: parseFloat(form.k || '0')
      },
      land_size: parseFloat(form.landSize || '1'),
      land_unit: 'acre',
      soil_type: 'Red' // Simplified default
    };

    setSubmitting(true);
    try {
      const res = await apiClient.post('/v1/yield/predict', payload);
      setResult(res.data || null);
    } catch (err) {
      console.error('Yield prediction error', err);
      setServerError(err.response?.data?.error || 'Unable to predict yield right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const prediction = result?.prediction;
  const gdd = result?.gdd;

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6 animate-fade-in pb-10 bg-white shadow-xl rounded-3xl border border-slate-200">

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-emerald-600 to-teal-500 rounded-xl shadow-lg">
            <TrendingUp className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Yield & GDD Forecast</h1>
            <p className="text-xs text-emerald-600 font-medium opacity-60">High-Precision Field Estimates</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className={`px-3 py-1 bg-slate-50 border border-slate-200 rounded-full flex items-center gap-2 text-xs transition-all ${resolvedLocation ? 'text-emerald-700 border-emerald-200 bg-emerald-50' : 'text-slate-400'}`}>
            <MapPin size={12} className={resolvedLocation ? 'text-emerald-500' : 'text-slate-400'} />
            {loadingLocation ? 'Detecting Location...' : resolvedLocation ? `${resolvedLocation.district || 'Farm Detected'}` : 'Location Required'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Input Form Column */}
        <div className="lg:col-span-4">
          <motion.form
            onSubmit={handleSubmit}
            className="bg-slate-50 border border-slate-200 p-5 rounded-2xl space-y-4 shadow-sm"
          >
            <h3 className="text-sm font-bold text-slate-400 mb-2 flex items-center gap-2 uppercase tracking-widest">
              Field Parameters
            </h3>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Crop Object</label>
                <select
                  value={form.crop}
                  onChange={(e) => handleChange('crop', e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-700 text-xs outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all font-medium"
                >
                  {CROPS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Sowing Date</label>
                  <input
                    type="date"
                    value={form.sowingDate}
                    onChange={(e) => handleChange('sowingDate', e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg px-2 py-2 text-slate-700 text-[11px] outline-none focus:ring-2 focus:ring-emerald-500/20 font-medium"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Land (Acres)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={form.landSize}
                    onChange={(e) => handleChange('landSize', e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-700 text-xs outline-none focus:ring-2 focus:ring-emerald-500/20 font-medium"
                  />
                </div>
              </div>

              <div className="space-y-1 pt-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 block">Nutrient Inputs (kg/acre)</label>
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-white p-2 rounded-lg border border-slate-200 shadow-sm">
                    <span className="text-[9px] text-slate-400 block mb-1 font-bold">NITROGEN</span>
                    <input
                      type="number"
                      value={form.n}
                      onChange={(e) => handleChange('n', e.target.value)}
                      className="w-full bg-transparent border-none text-slate-700 text-sm font-black p-0 outline-none"
                    />
                  </div>
                  <div className="bg-white p-2 rounded-lg border border-slate-200 shadow-sm">
                    <span className="text-[9px] text-slate-400 block mb-1 font-bold">PHOSPHORUS</span>
                    <input
                      type="number"
                      value={form.p}
                      onChange={(e) => handleChange('p', e.target.value)}
                      className="w-full bg-transparent border-none text-slate-700 text-sm font-black p-0 outline-none"
                    />
                  </div>
                  <div className="bg-white p-2 rounded-lg border border-slate-200 shadow-sm">
                    <span className="text-[9px] text-slate-400 block mb-1 font-bold">POTASSIUM</span>
                    <input
                      type="number"
                      value={form.k}
                      onChange={(e) => handleChange('k', e.target.value)}
                      className="w-full bg-transparent border-none text-slate-700 text-sm font-black p-0 outline-none"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full mt-4 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm shadow-md transition-all active:scale-[0.98] flex items-center justify-center gap-2"
              >
                {submitting ? <Activity className="animate-spin" size={16} /> : <Zap size={16} />}
                <span>{submitting ? 'Calculating...' : 'Estimate Potential'}</span>
              </button>
            </div>
          </motion.form>
        </div>

        {/* Results Column */}
        <div className="lg:col-span-8">
          {!prediction ? (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center bg-slate-50 border border-slate-100 rounded-2xl p-8 text-center">
              <Sprout size={60} className="text-slate-200 mb-4" />
              <h3 className="text-xl font-bold text-slate-300 mb-2">Ready for Prediction</h3>
              <p className="text-slate-300 text-sm max-w-xs font-medium">Enter your field parameters and NPK inputs to generate a location-aware yield estimate.</p>
            </div>
          ) : (
            <div className="space-y-6 animate-slide-up">

              {/* Prediction Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gradient-to-br from-emerald-600 to-teal-700 p-6 rounded-2xl shadow-xl text-white relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-8 opacity-10">
                    <TrendingUp size={100} />
                  </div>
                  <p className="text-[10px] text-emerald-100 uppercase font-black tracking-widest mb-1">Total Estimated Output</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-5xl font-black">{prediction.total_tonnage_t.toFixed(2)}</span>
                    <span className="text-lg text-emerald-100 font-bold">Tons</span>
                  </div>
                  <p className="text-[11px] text-white/60 mt-2 font-medium">
                    Confidence Interval: <span className="text-white">±{prediction.confidence_interval_pct.toFixed(0)}%</span>
                  </p>
                </div>

                <div className="bg-white border border-slate-200 p-6 rounded-2xl flex flex-col justify-center shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-full -mr-16 -mt-16 opacity-50" />
                  <div className="space-y-4 relative">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-400 font-bold uppercase">Yield per Acre</span>
                      <span className="text-2xl font-black text-slate-800">{prediction.yield_per_acre_t.toFixed(2)} <span className="text-[10px] text-slate-400 ml-1">t/ac</span></span>
                    </div>
                    <div className="flex justify-between items-center border-t border-slate-100 pt-3">
                      <span className="text-xs text-slate-400 font-bold uppercase">Biomass Index</span>
                      <div className="flex gap-1.5">
                        {[1, 2, 3, 4, 5].map(i => (
                          <div key={i} className={`w-2 h-4 rounded-full transition-all duration-500 ${i <= (prediction.biomass_index * 5) ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]' : 'bg-slate-100'}`} />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Nutrients & GDD Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm">
                  <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-4">Nutrient Status</h4>
                  {prediction.nutrient_gap_message ? (
                    <p className="text-xs text-amber-700 leading-relaxed font-bold bg-amber-50 border border-amber-100 p-3 rounded-xl italic">
                      {prediction.nutrient_gap_message}
                    </p>
                  ) : (
                    <div className="flex items-center gap-3 text-emerald-700 bg-emerald-50 p-3 rounded-xl border border-emerald-100">
                      <CheckCircle size={18} className="text-emerald-500" />
                      <span className="text-xs font-black">NPK levels are optimal for this stage.</span>
                    </div>
                  )}
                </div>

                <div className="bg-white border border-slate-200 p-5 rounded-2xl flex flex-col justify-between shadow-sm">
                  <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2">Growth Environment</h4>
                  {gdd ? (
                    <div>
                      <div className="flex items-baseline gap-2 mb-1">
                        <span className="text-3xl font-black text-slate-800">{gdd.cumulative_gdd.toFixed(0)}</span>
                        <span className="text-[10px] text-slate-400 uppercase font-black">GDD Units</span>
                      </div>
                      <p className="text-[10px] text-slate-500 leading-tight font-medium">
                        Thermal accumulation current season. Maturity health: <span className="text-emerald-600 font-bold">{(prediction.maturity_index * 100).toFixed(0)}%</span>
                      </p>
                    </div>
                  ) : (
                    <p className="text-[10px] text-slate-300 italic">Weather telemetry unavailable for this GPS point.</p>
                  )}
                </div>
              </div>

              {serverError && (
                <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-center text-red-600 text-[10px] font-black uppercase tracking-widest">
                  {serverError}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CheckCircle({ size, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}

export default YieldInputForm;
