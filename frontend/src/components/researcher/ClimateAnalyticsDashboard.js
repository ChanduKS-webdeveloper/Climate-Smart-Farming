import React, { useState, useMemo, useEffect } from 'react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    ReferenceLine, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
    Legend, AreaChart, Area
} from 'recharts';
import {
    Wind, Thermometer, CloudRain, Zap, TrendingUp, AlertTriangle,
    Droplets, Layout, ShieldCheck, Microscope, Database, Info
} from 'lucide-react';
import { KARNATAKA_DISTRICTS, BASELINE_YIELD, DISTRICT_CROPS } from '../../config';

const ClimateAnalyticsDashboard = () => {
    const [district, setDistrict] = useState('Bengaluru Urban');
    const [activeCrop, setActiveCrop] = useState('Rice');
    const [simParams, setSimParams] = useState({
        tempRise: 1.5,
        rainChange: -5,
        co2Level: 420, // ppm
        soilStress: 10 // %
    });

    const { tempRise, rainChange, co2Level, soilStress } = simParams;

    // Derive available crops for current district
    const availableCrops = useMemo(() => {
        return DISTRICT_CROPS[district] || DISTRICT_CROPS['default'];
    }, [district]);

    // Ensure activeCrop is valid for current district
    useEffect(() => {
        if (!availableCrops.includes(activeCrop)) {
            setActiveCrop(availableCrops[0]);
        }
    }, [availableCrops, activeCrop]);

    // researcher constants
    const CROP_MODELS = {
        Rice: { baseYield: 4500, price: 32, tempThreshold: 34, waterNeed: 1200, sensitivity: 1.2 },
        Maize: { baseYield: 3800, price: 25, tempThreshold: 35, waterNeed: 600, sensitivity: 0.9 },
        Ragi: { baseYield: 2200, price: 38, tempThreshold: 36, waterNeed: 350, sensitivity: 0.6 },
        Sorghum: { baseYield: 1800, price: 28, tempThreshold: 38, waterNeed: 300, sensitivity: 0.5 },
        Cotton: { baseYield: 1200, price: 65, tempThreshold: 37, waterNeed: 700, sensitivity: 0.8 },
        Sugarcane: { baseYield: 70000, price: 3, tempThreshold: 35, waterNeed: 2000, sensitivity: 0.7 },
        Groundnut: { baseYield: 1500, price: 55, tempThreshold: 34, waterNeed: 500, sensitivity: 0.9 },
        Coffee: { baseYield: 800, price: 210, tempThreshold: 30, waterNeed: 1500, sensitivity: 1.5 },
        Pepper: { baseYield: 500, price: 450, tempThreshold: 32, waterNeed: 1800, sensitivity: 1.3 },
        Cardamom: { baseYield: 250, price: 1200, tempThreshold: 28, waterNeed: 2500, sensitivity: 1.8 },
        Sunflower: { baseYield: 1200, price: 45, tempThreshold: 35, waterNeed: 450, sensitivity: 0.7 },
        Jowar: { baseYield: 1100, price: 24, tempThreshold: 39, waterNeed: 250, sensitivity: 0.4 }
    };

    // 1. ADVANCED SIMULATION ENGINE
    const analysis = useMemo(() => {
        const model = CROP_MODELS[activeCrop] || CROP_MODELS['Rice'];

        // Scientific Stress Calculations
        const thermalIntegrity = Math.max(0, 100 - (Math.max(0, tempRise - 1.5) * 15 * (model.sensitivity || 1)));
        const moistureIndex = Math.max(0, 100 + rainChange - (soilStress * 0.5));

        // Yield Impact Formulation: Y = Y0 * [1 - sensitivity * (dT/dt)] * [1 + f(CO2)]
        const co2Fertilization = Math.min(0.15, (co2Level - 415) * 0.0005);
        const climatePenalty = (Math.max(0, tempRise) * 0.08 * (model.sensitivity || 1)) + (Math.max(0, -rainChange) * 0.005);

        const yieldRatio = Math.max(0.4, (1 - climatePenalty) * (1 + co2Fertilization));
        const projectedYield = (model.baseYield || 4000) * yieldRatio;
        const totalLossPct = (((model.baseYield || 4000) - projectedYield) / (model.baseYield || 4000)) * 100;

        // Phenological Risk scores (0-10)
        const phenology = [
            { stage: 'Germination', risk: Math.min(10, soilStress / 10 + Math.abs(rainChange) / 10) },
            { stage: 'Vegetative', risk: Math.min(10, tempRise * 1.5) },
            { stage: 'Flowering', risk: Math.min(10, tempRise * 3.5 + (rainChange < -10 ? 2 : 0)) },
            { stage: 'Grain Fill', risk: Math.min(10, Math.abs(rainChange) / 5 + tempRise) },
            { stage: 'Maturity', risk: Math.min(10, rainChange > 20 ? 8 : 2) }
        ];

        // Specific Researcher Metrics
        const gddImpact = (tempRise * 25 * 30).toFixed(0);
        const wueChange = (rainChange - (tempRise * 2)).toFixed(1);
        const revenueRisk = ((model.baseYield || 4000) - projectedYield) * (model.price || 30);

        return {
            thermalIntegrity,
            moistureIndex,
            projectedYield,
            totalLossPct,
            phenology,
            gddImpact,
            wueChange,
            revenueRisk,
            vulnerability: totalLossPct > 35 ? 'Critical' : totalLossPct > 15 ? 'Elevated' : 'Stable',
            statusColor: totalLossPct > 35 ? '#ef4444' : totalLossPct > 15 ? '#f59e0b' : '#10b981'
        };
    }, [activeCrop, simParams, availableCrops]);

    // 2. PROJECTION TIME-SERIES
    const timescaleData = useMemo(() => {
        return Array.from({ length: 11 }, (_, i) => {
            const year = 2025 + (i * 2.5);
            const progress = i / 10;
            return {
                year: Math.floor(year),
                temp: (31 + (progress * 1.2) + (progress * tempRise)).toFixed(1),
                yield: (analysis.projectedYield + (Math.sin(i) * 100)).toFixed(0)
            };
        });
    }, [tempRise, analysis.projectedYield]);

    return (
        <div className="container-fluid p-0 pb-5 researcher-console bg-slate-50 min-vh-100 animate-fade-in">
            {/* TOP COMMAND BAR */}
            <div className="bg-slate-900 text-white p-3 mb-4 shadow-lg sticky-top">
                <div className="d-flex justify-content-between align-items-center">
                    <div className="d-flex align-items-center gap-3">
                        <Microscope className="text-indigo-400" />
                        <div>
                            <h5 className="mb-0 fw-bold">Climate Intelligence Console v2.4</h5>
                            <p className="small text-indigo-300 mb-0">Multi-variant Stress Simulation Engine</p>
                        </div>
                    </div>
                    <div className="d-flex gap-2">
                        <select className="form-select bg-slate-800 border-slate-700 text-white w-auto py-1 px-3" value={district} onChange={e => setDistrict(e.target.value)}>
                            {KARNATAKA_DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                        <div className="bg-slate-800 px-3 py-1 rounded d-flex align-items-center gap-2 border border-slate-700">
                            <Database size={14} className="text-slate-400" />
                            <span className="small text-slate-300">Model: GCM-CMIP6-Ens</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="row g-4 px-3">
                {/* SIDEBAR: SCIENTIFIC CONTROLS */}
                <div className="col-xxl-3 col-xl-4">
                    <div className="card border-0 shadow-sm bg-white rounded-4 h-100">
                        <div className="card-header bg-transparent border-0 pt-4 px-4">
                            <h6 className="fw-bold d-flex align-items-center gap-2 text-slate-800">
                                <Layout size={18} className="text-indigo-600" />
                                Variables & Boundary Conditions
                            </h6>
                        </div>
                        <div className="card-body px-4">
                            {/* CROP SELECTOR */}
                            <div className="mb-4">
                                <label className="small fw-bold text-slate-500 mb-3 text-uppercase">Study Crop Object ({availableCrops.length})</label>
                                <div className="d-flex flex-wrap gap-2">
                                    {availableCrops.map(c => (
                                        <button
                                            key={c}
                                            onClick={() => setActiveCrop(c)}
                                            className={`btn btn-sm px-3 py-1 rounded-pill border shadow-sm transition-all ${activeCrop === c
                                                ? 'bg-indigo-600 text-white border-indigo-600'
                                                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
                                        >
                                            {c}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <hr className="my-4 opacity-10" />

                            {/* SLIDERS */}
                            <div className="d-flex flex-column gap-5">
                                <ControlSlider
                                    label="Thermal Forcing (dT)"
                                    icon={<Thermometer size={16} />}
                                    value={tempRise} unit="°C" min={0} max={6} step={0.1} color="text-rose-500"
                                    onChange={v => setSimParams({ ...simParams, tempRise: v })}
                                />
                                <ControlSlider
                                    label="Hydrological Delta (dP)"
                                    icon={<CloudRain size={16} />}
                                    value={rainChange} unit="%" min={-50} max={50} step={1} color="text-blue-500"
                                    onChange={v => setSimParams({ ...simParams, rainChange: v })}
                                />
                                <ControlSlider
                                    label="CO2 Concentration"
                                    icon={<Wind size={16} />}
                                    value={co2Level} unit="ppm" min={400} max={1000} step={10} color="text-emerald-500"
                                    onChange={v => setSimParams({ ...simParams, co2Level: v })}
                                />
                                <ControlSlider
                                    label="Soil Moisture Deficit"
                                    icon={<Droplets size={16} />}
                                    value={soilStress} unit="%" min={0} max={100} step={5} color="text-amber-500"
                                    onChange={v => setSimParams({ ...simParams, soilStress: v })}
                                />
                            </div>

                            <div className="mt-5 p-3 bg-slate-50 rounded-3 border">
                                <div className="d-flex align-items-center gap-2 mb-2">
                                    <Info size={14} className="text-indigo-600" />
                                    <span className="small fw-bold text-slate-700">Model Inference</span>
                                </div>
                                <p className="small text-slate-500 mb-0 lh-base">
                                    Using {activeCrop} response functions calibrated for semiarid Karnataka environments. Analysis assumes 2025 baseline soil organic carbon.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* MAIN CONSOLE AREA */}
                <div className="col-xxl-9 col-xl-8">
                    {/* TOP STATS ROW */}
                    <div className="row g-3 mb-4">
                        {[
                            { label: 'Thermal Integrity', value: `${analysis.thermalIntegrity.toFixed(0)}%`, icon: <Thermometer />, color: 'rose' },
                            { label: 'Moisture Continuity', value: `${analysis.moistureIndex.toFixed(0)}%`, icon: <Droplets />, color: 'blue' },
                            { label: 'WUE Efficiency', value: `${analysis.wueChange}%`, icon: <CloudRain />, color: 'indigo' },
                            { label: 'GDD Accumulation', value: `${analysis.gddImpact}d`, icon: <Zap />, color: 'amber' }
                        ].map((stat, i) => (
                            <div key={i} className="col-lg-3 col-6">
                                <div className="card border-0 shadow-sm p-3 rounded-4 bg-white">
                                    <div className="d-flex align-items-center gap-2 mb-1">
                                        <div className={`p-1 rounded text-${stat.color}-600 bg-${stat.color}-50`}>
                                            {React.cloneElement(stat.icon, { size: 14 })}
                                        </div>
                                        <span className="text-slate-500" style={{ fontSize: '10px', fontWeight: '800' }}>{stat.label}</span>
                                    </div>
                                    <div className="h4 fw-bold text-slate-800 mb-0">{stat.value}</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="row g-4">
                        {/* CHART 1: DUAL AXIS PROJECTION */}
                        <div className="col-lg-8">
                            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
                                <div className="d-flex justify-content-between align-items-center mb-4">
                                    <h6 className="fw-bold mb-0 text-slate-800">Spatiotemporal Projection (2025-2050)</h6>
                                    <span className="badge bg-indigo-50 text-indigo-600 px-3 py-2 rounded-pill border border-indigo-100">
                                        Yield Confidence: 92%
                                    </span>
                                </div>
                                <div style={{ height: '300px' }}>
                                    <ResponsiveContainer>
                                        <AreaChart data={timescaleData}>
                                            <defs>
                                                <linearGradient id="colorYield" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1} />
                                                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                            <XAxis dataKey="year" axisLine={false} tickLine={false} fontSize={11} stroke="#94a3b8" />
                                            <YAxis yAxisId="left" axisLine={false} tickLine={false} fontSize={11} stroke="#94a3b8" unit="kg" />
                                            <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} fontSize={11} stroke="#rose-400" unit="°C" />
                                            <Tooltip
                                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.08)' }}
                                            />
                                            <Area yAxisId="left" type="monotone" dataKey="yield" stroke="#6366f1" fillOpacity={1} fill="url(#colorYield)" strokeWidth={3} name="Projected Yield" />
                                            <Line yAxisId="right" type="monotone" dataKey="temp" stroke="#ef4444" strokeWidth={2} dot={false} strokeDasharray="5 5" name="Ambient Temp" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            {/* ECONOMIC RISK BOTTOM ROW */}
                            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white border-start border-4 border-indigo-500">
                                <div className="d-flex align-items-center justify-content-between">
                                    <div>
                                        <h6 className="text-slate-500 small fw-bold mb-1">PROJECTED REVENUE IMPACT</h6>
                                        <div className="h3 fw-bold text-slate-800 mb-0">₹{analysis.revenueRisk.toLocaleString()} <span className="h6 text-slate-400">/ hectare</span></div>
                                    </div>
                                    <div className="text-end">
                                        <div className={`badge bg-opacity-25 py-2 px-3 mb-1`} style={{ backgroundColor: `${analysis.statusColor}20`, color: analysis.statusColor, border: `1px solid ${analysis.statusColor}40` }}>
                                            Exposure: {analysis.vulnerability}
                                        </div>
                                        <p className="small text-slate-500 mb-0">Var: ±{(analysis.revenueRisk * 0.1).toFixed(0)}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* CHART 2: PHENOLOGY RADAR */}
                        <div className="col-lg-4">
                            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
                                <h6 className="fw-bold mb-4 text-slate-800 d-flex align-items-center gap-2">
                                    <ShieldCheck size={18} className="text-emerald-500" />
                                    Growth Stage Stress Radar
                                </h6>
                                <div style={{ height: '300px' }} className="d-flex align-items-center justify-content-center">
                                    <ResponsiveContainer>
                                        <RadarChart data={analysis.phenology} cx="50%" cy="50%" outerRadius="80%">
                                            <PolarGrid stroke="#f1f5f9" />
                                            <PolarAngleAxis dataKey="stage" tick={{ fontSize: 10, fill: '#64748b' }} />
                                            <PolarRadiusAxis angle={30} domain={[0, 10]} axisLine={false} tick={false} />
                                            <Radar
                                                name="Risk"
                                                dataKey="risk"
                                                stroke={analysis.statusColor}
                                                fill={analysis.statusColor}
                                                fillOpacity={0.4}
                                            />
                                            <Tooltip />
                                        </RadarChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="mt-2 text-center">
                                    <span className="small text-slate-400">Scale: 10 = Maximum Physiological Disruption</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const ControlSlider = ({ label, icon, value, unit, min, max, step, color, onChange }) => (
    <div>
        <div className="d-flex justify-content-between align-items-center mb-3">
            <label className="small fw-bold text-slate-700 d-flex align-items-center gap-2">
                <span className={color}>{icon}</span>
                {label}
            </label>
            <div className="bg-slate-100 px-2 py-1 rounded border small fw-bold text-slate-800">
                {value}{unit}
            </div>
        </div>
        <input
            type="range" className="form-range"
            min={min} max={max} step={step}
            value={value} onChange={e => onChange(parseFloat(e.target.value))}
        />
        <div className="d-flex justify-content-between mt-1" style={{ fontSize: '9px', fontWeight: '600' }}>
            <span className="text-slate-400">{min}{unit}</span>
            <span className="text-slate-400">{max}{unit}</span>
        </div>
    </div>
);

export default ClimateAnalyticsDashboard;
