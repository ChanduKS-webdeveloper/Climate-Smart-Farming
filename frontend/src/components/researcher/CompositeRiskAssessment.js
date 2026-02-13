
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { ShieldAlert, AlertTriangle, TrendingUp, Zap, Leaf, DollarSign, CloudRain, BarChart3 } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useLocationContext } from '../../auth/LocationContext';
import { API_BASE_URL } from '../../config';

// Constants for District Selection
const KARNATAKA_DISTRICTS = [
  'Bagalkote', 'Belagavi', 'Bengaluru Rural', 'Bengaluru Urban', 'Bidar',
  'Chamarajanagar', 'Chikkaballapura', 'Chikkamagaluru', 'Chitradurga',
  'Dakshina Kannada', 'Davanagere', 'Dharwad', 'Gadag', 'Hassan', 'Haveri',
  'Kalaburagi', 'Kodagu', 'Kolar', 'Koppal', 'Mandya', 'Mysuru', 'Raichur',
  'Ramanagara', 'Shivamogga', 'Tumakuru', 'Udupi', 'Uttara Kannada',
  'Vijayapura', 'Yadgir'
];

const DISTRICT_CROPS = {
  'Vijayapura': ['Sorghum', 'Maize', 'Sunflower', 'Jowar'],
  'Kodagu': ['Coffee', 'Pepper', 'Cardamom'],
  'Davanagere': ['Cotton', 'Maize', 'Groundnut'],
  'Belagavi': ['Sugarcane', 'Maize', 'Jowar'],
  'Mysuru': ['Sugarcane', 'Ragi', 'Maize'],
  'Mandya': ['Sugarcane', 'Rice', 'Ragi'],
  'Raichur': ['Rice', 'Cotton', 'Sunflower'],
  'default': ['Rice', 'Maize', 'Sorghum', 'Cotton', 'Sugarcane', 'Groundnut']
};

const CompositeRiskAssessment = () => {
  const { resolvedLocation } = useLocationContext();
  const [district, setDistrict] = useState('Bengaluru');
  const [taluk, setTaluk] = useState('');
  const [historicalVulnerability, setHistoricalVulnerability] = useState(0.5);
  const [crop, setCrop] = useState('Rice');

  const [availableCrops, setAvailableCrops] = useState(DISTRICT_CROPS['default']);

  // Risk Pillars State (0 to 1)
  const [scores, setScores] = useState({
    production: 0.4,
    climate: 0.6,
    market: 0.3,
    financial: 0.2
  });

  // Sync with location context only on mount/change, but allow override
  useEffect(() => {
    if (resolvedLocation?.district) {
      setDistrict(resolvedLocation.district);
      setTaluk(resolvedLocation.taluk || '');
    }
  }, [resolvedLocation]);

  // Update crops when district changes
  useEffect(() => {
    const districtKey = Object.keys(DISTRICT_CROPS).find(k => district.includes(k)) || 'default';
    setAvailableCrops(DISTRICT_CROPS[districtKey] || DISTRICT_CROPS['default']);
  }, [district]);

  // Fetch Historical Context
  useEffect(() => {
    const fetchContext = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/v1/risk/context?district=${district}`);
        setHistoricalVulnerability(res.data.vulnerability_index || 0.5);
      } catch (err) {
        console.error("Failed to fetch risk context", err);
        setHistoricalVulnerability(0.5); // Fallback
      }
    };
    fetchContext();
  }, [district]);

  // CLIENT-SIDE SYNCHRONOUS CALCULATION
  const riskIndex = useMemo(() => {
    // Weighted sum: Production(0.35) + Climate(0.25) + Market(0.25) + Financial(0.15)
    return (scores.production * 0.35) +
      (scores.climate * 0.25) +
      (scores.market * 0.25) +
      (scores.financial * 0.15);
  }, [scores]);

  const handleScoreChange = (pillar, value) => {
    setScores(prev => ({ ...prev, [pillar]: parseFloat(value) }));
  };

  const isHighRisk = riskIndex > 0.7;

  // Gauge Data
  const gaugeData = useMemo(() => {
    const score = riskIndex;
    return [
      { name: 'Score', value: score, color: score > 0.7 ? '#ef4444' : score > 0.4 ? '#fbbf24' : '#22c55e' },
      { name: 'Remaining', value: 1 - score, color: '#e5e7eb' }
    ];
  }, [riskIndex]);

  const getRiskLabel = (score) => {
    if (score > 0.7) return { text: 'High Risk', color: 'text-red-600', bg: 'bg-red-100' };
    if (score > 0.4) return { text: 'Moderate', color: 'text-amber-600', bg: 'bg-amber-100' };
    return { text: 'Low Risk', color: 'text-green-600', bg: 'bg-green-100' };
  }

  const pillarsConfig = [
    { id: 'production', label: 'Production', icon: Leaf, color: 'bg-emerald-500' },
    { id: 'climate', label: 'Climate', icon: CloudRain, color: 'bg-blue-500' },
    { id: 'market', label: 'Market', icon: TrendingUp, color: 'bg-purple-500' },
    { id: 'financial', label: 'Financial', icon: DollarSign, color: 'bg-orange-500' },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Automated Context */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 flex items-center">
              <ShieldAlert className="mr-3 h-7 w-7 text-indigo-600" />
              Composite Risk Assessment
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              Multi-factor scoring for {district}{taluk ? `, ${taluk} ` : ''} • GPS-Verified
            </p>
          </div>
          <div className="bg-indigo-50 px-4 py-2 rounded-lg border border-indigo-100">
            <span className="text-xs font-semibold text-indigo-600 uppercase block">Inherent Risk Index</span>
            <span className="text-xl font-bold text-indigo-900">{(historicalVulnerability * 100).toFixed(0)}%</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar: Controls */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
            <h3 className="text-sm font-bold text-slate-700 uppercase mb-4 flex items-center gap-2">
              <Zap size={16} className="text-yellow-500" /> Scenario Controls
            </h3>

            <div className="space-y-5">
              {/* Added District Selector */}
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Select District</label>
                <select
                  className="w-full text-sm border-slate-200 rounded-lg"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                >
                  {KARNATAKA_DISTRICTS.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Target Crop</label>
                <select
                  className="w-full text-sm border-slate-200 rounded-lg"
                  value={crop}
                  onChange={(e) => setCrop(e.target.value)}
                >
                  {availableCrops.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="border-t pt-4">
                <p className="text-xs text-slate-500 mb-3">Adjust pillar scores to simulate scenarios:</p>
                {[
                  { id: 'production', label: 'Production Risk' },
                  { id: 'climate', label: 'Climate Risk' },
                  { id: 'market', label: 'Market Risk' },
                  { id: 'financial', label: 'Financial Risk' }
                ].map(pillar => (
                  <div key={pillar.id} className="mb-3">
                    <div className="flex justify-between mb-1">
                      <label className="text-xs font-semibold text-slate-700">{pillar.label}</label>
                      <span className="text-xs font-bold text-indigo-600">{(scores[pillar.id] * 10).toFixed(1)}</span>
                    </div>
                    <input
                      type="range" min="0" max="1" step="0.1"
                      className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                      value={scores[pillar.id]}
                      onChange={(e) => handleScoreChange(pillar.id, e.target.value)}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content: SIMPLIFIED VISUALS */}
        <div className="lg:col-span-8 space-y-6">

          {/* 1. Risk Gauge (Speedometer) */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 text-center relative overflow-hidden">
            <h3 className="text-sm font-bold text-slate-700 uppercase mb-2">Overall Composite Risk Index (CRI)</h3>

            <div className="h-[200px] w-full flex justify-center items-end relative -mb-10">
              <ResponsiveContainer width={300} height={300}>
                <PieChart>
                  <Pie
                    data={gaugeData}
                    cx="50%"
                    cy="100%"
                    startAngle={180}
                    endAngle={0}
                    innerRadius={80}
                    outerRadius={120}
                    paddingAngle={0}
                    dataKey="value"
                    stroke="none"
                  >
                    {gaugeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>

              {/* Needle Score Display */}
              <div className="absolute bottom-10 left-0 right-0 text-center">
                <div className="text-4xl font-extrabold text-slate-800">
                  {riskIndex.toFixed(2)}
                </div>
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase mt-2 ${getRiskLabel(riskIndex).bg} ${getRiskLabel(riskIndex).color}`}>
                  {getRiskLabel(riskIndex).text}
                </span>
              </div>
            </div>

            <p className="text-sm text-slate-500 mt-12 max-w-md mx-auto">
              0.0 (Safe) ————————— 1.0 (Critical)
            </p>
          </div>

          {/* 2. Simplified Risk Breakdown Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pillarsConfig.map((pillar) => {
              const score = scores[pillar.id] || 0;
              const label = getRiskLabel(score);
              return (
                <div key={pillar.id} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center gap-4">
                  <div className={`p-3 rounded-full ${pillar.color} bg-opacity-10`}>
                    <pillar.icon className={`h-6 w-6 ${pillar.color.replace('bg-', 'text-')}`} />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-1">
                      <h4 className="font-semibold text-slate-700">{pillar.label}</h4>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded ${label.bg} ${label.color}`}>{label.text}</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${pillar.color}`}
                        style={{ width: `${score * 100}%` }}
                      ></div>
                    </div>
                    <p className="text-xs text-slate-400 mt-1 text-right">{(score * 10).toFixed(1)} / 10</p>
                  </div>
                </div>
              )
            })}
          </div>

          {/* 3. Action Recommendation */}
          <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-5 flex gap-4 items-start">
            <Zap className="text-indigo-600 flex-shrink-0 mt-1" />
            <div>
              <h4 className="font-bold text-indigo-900">Strategic Recommendation</h4>
              <p className="text-sm text-indigo-800 mt-1">
                {isHighRisk
                  ? "Immediate risk mitigation required. Consider diversifying into climate-resilient crop varieties and securing crop insurance."
                  : "Risk levels are manageable. Focus on optimizing input costs and monitoring market trends for best returns."}
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default CompositeRiskAssessment;
