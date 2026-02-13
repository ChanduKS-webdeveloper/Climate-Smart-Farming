
import React, { useState } from 'react';
import { Droplet, MapPin, Activity, CheckCircle } from 'lucide-react';
import FarmLocator from './FarmLocator';
import DamInfoCard from './DamInfoCard';
import SoilMoistureEstimator from './SoilMoistureEstimator';
import IrrigationSchedule from './IrrigationSchedule';
import { getWaterIntelligence } from '../../services/WaterService';

const WaterIntelligence = () => {
    const [location, setLocation] = useState(null);
    const [inputs, setInputs] = useState({
        crop_type: 'Paddy',
        sowing_date: '',
        irrigation_type: 'Canal',
        soil_type: 'Red'
    });
    const [intelligenceData, setIntelligenceData] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleLocationFound = (locData) => {
        setLocation(locData);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setInputs(prev => ({ ...prev, [name]: value }));
    };

    const handleAnalyze = async () => {
        if (!location) {
            alert("Please detect location first.");
            return;
        }
        setLoading(true);
        try {
            const payload = {
                ...inputs,
                district: location.district
            };
            const data = await getWaterIntelligence(payload);
            setIntelligenceData(data);
        } catch (error) {
            console.error("Analysis failed", error);
            alert("Failed to analyze data.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6 animate-fade-in pb-10 bg-slate-900/40 rounded-3xl backdrop-blur-sm border border-white/5">

            {/* Header: Compact */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-xl shadow-lg shadow-blue-500/10">
                        <Droplet className="text-white" size={24} />
                    </div>
                    <h1 className="text-2xl font-bold text-white tracking-tight">Water Intelligence</h1>
                </div>
                {location && (
                    <div className="px-3 py-1 bg-white/5 border border-white/10 rounded-full flex items-center gap-2 text-blue-200 text-xs">
                        <MapPin size={12} className="text-blue-400" />
                        {location.district}
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                {/* Left Column: Compact Inputs */}
                <div className="lg:col-span-3 space-y-4">
                    <FarmLocator onLocationFound={handleLocationFound} />

                    <div className="bg-white/5 backdrop-blur-md border border-white/10 p-5 rounded-2xl">
                        <h3 className="text-lg font-bold text-white mb-4">Settings</h3>

                        <div className="space-y-4">
                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-blue-300 uppercase tracking-wider">Crop</label>
                                <select
                                    name="crop_type"
                                    value={inputs.crop_type}
                                    onChange={handleInputChange}
                                    className="w-full bg-slate-950/50 border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none transition-all"
                                >
                                    <option value="Paddy">Paddy</option>
                                    <option value="Ragi">Ragi</option>
                                    <option value="Maize">Maize</option>
                                    <option value="Sugarcane">Sugarcane</option>
                                    <option value="Pulses">Pulses</option>
                                    <option value="Cotton">Cotton</option>
                                    <option value="Coffee">Coffee</option>
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-blue-300 uppercase tracking-wider">Sowing Date</label>
                                <input
                                    type="date"
                                    name="sowing_date"
                                    value={inputs.sowing_date}
                                    onChange={handleInputChange}
                                    className="w-full bg-slate-950/50 border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <label className="text-xs font-semibold text-blue-300 uppercase tracking-wider">Source</label>
                                    <select
                                        name="irrigation_type"
                                        value={inputs.irrigation_type}
                                        onChange={handleInputChange}
                                        className="w-full bg-slate-950/50 border border-white/10 rounded-lg px-2 py-2 text-white text-xs outline-none"
                                    >
                                        <option value="Canal">Canal</option>
                                        <option value="Borewell">Borewell</option>
                                        <option value="Drip">Drip</option>
                                    </select>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-semibold text-blue-300 uppercase tracking-wider">Soil</label>
                                    <select
                                        name="soil_type"
                                        value={inputs.soil_type}
                                        onChange={handleInputChange}
                                        className="w-full bg-slate-950/50 border border-white/10 rounded-lg px-2 py-2 text-white text-xs outline-none"
                                    >
                                        <option value="Red">Red</option>
                                        <option value="Black">Black</option>
                                        <option value="Loamy">Loamy</option>
                                    </select>
                                </div>
                            </div>

                            <button
                                onClick={handleAnalyze}
                                disabled={loading || !location}
                                className="w-full mt-4 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-sm shadow-lg transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {loading ? (
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <Activity size={16} />
                                )}
                                <span>{loading ? 'Analyzing' : 'Analyze'}</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right Column: Dynamic Results */}
                <div className="lg:col-span-9">
                    {!intelligenceData ? (
                        <div className="h-full min-h-[400px] flex flex-col items-center justify-center bg-white/5 border border-white/10 rounded-2xl p-8 text-center">
                            <Droplet size={60} className="text-white/5 mb-4" />
                            <h3 className="text-xl font-bold text-white/40 mb-2">Awaiting Inputs</h3>
                            <p className="text-white/20 text-sm max-w-xs">Provide farm details to generate irrigation schedules and water requirements.</p>
                        </div>
                    ) : (
                        <div className="space-y-6 animate-slide-up">

                            {/* Summary Stats Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <IrrigationSchedule recommendation={intelligenceData.recommendation} />
                                <SoilMoistureEstimator moistureData={intelligenceData.soil_moisture} />

                                <div className="bg-gradient-to-br from-blue-900/30 to-slate-900/50 border border-blue-500/20 p-6 rounded-2xl flex flex-col justify-between">
                                    <div>
                                        <p className="text-[10px] text-blue-300 uppercase font-black tracking-widest mb-2 opacity-70">Daily Requirement (ETc)</p>
                                        <div className="flex items-baseline gap-2">
                                            <span className="text-4xl font-black text-white">{intelligenceData.water_req?.etc_mm_day}</span>
                                            <span className="text-xs text-blue-300 font-bold opacity-60">mm/day</span>
                                        </div>
                                    </div>
                                    <div className="mt-4 pt-4 border-t border-white/5 grid grid-cols-2 gap-2">
                                        <div>
                                            <p className="text-[9px] text-white/30 uppercase">Crop Coeff</p>
                                            <p className="text-sm font-mono text-white">{intelligenceData.water_req?.kc}</p>
                                        </div>
                                        <div>
                                            <p className="text-[9px] text-white/30 uppercase">Ref ET (ETo)</p>
                                            <p className="text-sm font-mono text-white">{intelligenceData.water_req?.eto}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Detailed Context Area */}
                            <div className="grid grid-cols-1 gap-6">
                                {inputs.irrigation_type === 'Canal' && (
                                    <DamInfoCard damData={intelligenceData.source_info} />
                                )}

                                {inputs.irrigation_type === 'Borewell' && (
                                    <div className="bg-gradient-to-br from-amber-900/20 to-slate-900/50 border border-amber-500/20 p-6 rounded-2xl">
                                        <h3 className="text-lg font-bold text-amber-200 mb-4 flex items-center gap-2">
                                            <Activity size={18} className="text-amber-500" /> Borewell Analytics
                                        </h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="bg-black/20 p-4 rounded-xl">
                                                <p className="text-xs text-amber-200/50 uppercase font-bold tracking-wider mb-2">Groundwater Stress</p>
                                                <div className="flex items-center gap-3">
                                                    <span className="text-3xl font-black text-amber-400">{intelligenceData.source_info?.stress_level}</span>
                                                    <span className="text-[11px] text-white/60 leading-tight">{intelligenceData.source_info?.depth_trend}</span>
                                                </div>
                                            </div>
                                            <div className="bg-blue-500/5 border border-blue-500/10 p-4 rounded-xl flex items-center gap-3">
                                                <span className="text-2xl">💡</span>
                                                <p className="text-xs italic text-blue-100/80 leading-relaxed">{intelligenceData.source_info?.advice}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {['Drip', 'Sprinkler'].includes(inputs.irrigation_type) && (
                                    <div className="bg-gradient-to-br from-emerald-900/20 to-slate-900/50 border border-emerald-500/20 p-6 rounded-2xl">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <CheckCircle className="text-emerald-500" size={24} />
                                                <div>
                                                    <h3 className="text-lg font-bold text-emerald-100">Smart Efficiency Active</h3>
                                                    <p className="text-xs text-emerald-200/60 font-medium">Water savings estimated at +40% vs flood irrigation</p>
                                                </div>
                                            </div>
                                            <div className="hidden sm:flex gap-2">
                                                <span className="px-3 py-1 bg-emerald-500/10 rounded-full text-[10px] text-emerald-400 border border-emerald-500/20 font-bold uppercase tracking-wider">Eco-Friendly</span>
                                                <span className="px-3 py-1 bg-emerald-500/10 rounded-full text-[10px] text-emerald-400 border border-emerald-500/20 font-bold uppercase tracking-wider">Efficient</span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default WaterIntelligence;
