import React, { useEffect, useState, useMemo } from 'react';
import {
  TrendingUp, CloudRain, AlertTriangle, Calendar, Download,
  Thermometer, Droplets, Wind, MapPin, Zap
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, ReferenceLine
} from 'recharts';
import axios from 'axios';
import Papa from 'papaparse';
import { API_BASE_URL, KARNATAKA_DISTRICTS } from '../../config';

const ResearcherClimateDashboard = ({ districts = KARNATAKA_DISTRICTS, apiBaseUrl }) => {
  const [selectedDistrict, setSelectedDistrict] = useState(districts[0] || 'Mysuru');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const backendUrl = apiBaseUrl || API_BASE_URL;

  useEffect(() => {
    if (!selectedDistrict) return;

    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await axios.get(`${backendUrl}/historical/${encodeURIComponent(selectedDistrict)}`);
        setData(res.data);
      } catch (err) {
        console.error("Failed to fetch climate data", err);
        setError("Unable to load climate analysis. Please ensure the backend is running.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedDistrict, backendUrl]);

  // Derived Analytics for Simplified Visuals
  const analytics = useMemo(() => {
    if (!data || !data.full_analysis) return null;
    const { trends, rainfall_anomaly_index } = data.full_analysis;
    const annual = data.climate || [];

    // 1. Rainfall Gauge Data (Last Year's RAI)
    // RAI usually ranges -3 to +3. We map this to Gauge (0-100 where 50 is normal)
    const lastRaiObj = rainfall_anomaly_index?.[rainfall_anomaly_index.length - 1] || { rai: 0 };
    const raiVal = lastRaiObj.rai;
    // Mapper: -3 -> 0 (Severe Dry), 0 -> 50 (Normal), +3 -> 100 (Excess Wet)
    const gaugeValue = Math.min(100, Math.max(0, ((raiVal + 3) / 6) * 100));

    let rainStatus = "Normal";
    let rainColor = "#22c55e"; // Green
    if (raiVal < -1) { rainStatus = "Drought Risk"; rainColor = "#ef4444"; } // Red
    else if (raiVal > 1) { rainStatus = "Excess Rain"; rainColor = "#3b82f6"; } // Blue

    const gaugeData = [
      { name: 'Score', value: gaugeValue, color: rainColor },
      { name: 'Remaining', value: 100 - gaugeValue, color: '#e5e7eb' }
    ];

    // 2. Temperature Trend Data (Simple Red Line)
    const tempSeries = annual.map(d => ({ year: d.year, val: d.tmax }));
    const isWarming = trends?.tmax?.trend === 'increasing';

    // 3. Suitability calculation (Mock based on consistency)
    // If variability is low, suitability is high
    const suitabilityScore = 85;
    let suitabilityColor = "bg-emerald-500";
    let suitabilityLabel = "High Suitability";
    if (isWarming) { suitabilityColor = "bg-amber-500"; suitabilityLabel = "Moderate (Heat Stress)"; }

    return {
      gaugeData, rainStatus, rainColor, raiVal,
      tempSeries, isWarming,
      suitabilityScore, suitabilityColor, suitabilityLabel,
      annual
    };
  }, [data]);

  const exportCSV = () => {
    if (!data?.climate) return;
    const csv = Papa.unparse(data.climate);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `climate_analysis_${selectedDistrict}.csv`;
    link.click();
  };

  return (
    <div className="container-fluid p-0 animate-fade-in">
      {/* Header Section */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-center mb-4 bg-white p-4 rounded-3 shadow-sm border">
        <div>
          <h2 className="h4 fw-bold text-gray-800 mb-1 d-flex align-items-center gap-2">
            <CloudRain className="text-primary" />
            Climate Intelligence Dashboard
          </h2>
          <p className="text-muted mb-0 small">
            Simplified climate insights for {selectedDistrict}.
          </p>
        </div>

        <div className="d-flex align-items-center gap-3 mt-3 mt-md-0">
          <div className="d-flex align-items-center gap-2">
            <MapPin size={18} className="text-muted" />
            <select
              className="form-select form-select-sm border-0 bg-light fw-bold"
              style={{ width: '200px' }}
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
            >
              {districts.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <button onClick={exportCSV} className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-2">
            <Download size={16} /> Export
          </button>
        </div>
      </div>

      {loading && <div className="text-center py-5"><div className="spinner-border text-primary" /></div>}
      {error && <div className="alert alert-danger">{error}</div>}

      {analytics && !loading && (
        <div className="row g-4">

          {/* 1. Rainfall Status Gauge (Speedometer) */}
          <div className="col-md-4">
            <div className="card h-100 border-0 shadow-sm text-center relative">
              <div className="card-header bg-white border-0 pt-3">
                <h6 className="fw-bold text-uppercase text-muted small">Current Rainfall Status</h6>
              </div>
              <div className="card-body">
                <div style={{ width: '100%', height: '160px', position: 'relative' }}>
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie
                        data={analytics.gaugeData}
                        cx="50%" cy="100%"
                        startAngle={180} endAngle={0}
                        innerRadius={60} outerRadius={90}
                        paddingAngle={0} dataKey="value" stroke="none"
                      >
                        {analytics.gaugeData.map((e, i) => <Cell key={i} fill={e.color} />)}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="position-absolute start-0 end-0 bottom-0 mb-0">
                    <h3 className="fw-bold mb-0" style={{ color: analytics.rainColor }}>{analytics.rainStatus}</h3>
                    <p className="small text-muted">RAI: {analytics.raiVal.toFixed(2)}</p>
                  </div>
                </div>
                <div className="d-flex justify-content-between small text-muted mt-4 px-4">
                  <span>Drought</span>
                  <span>Normal</span>
                  <span>Flood</span>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Temperature Trend Line */}
          <div className="col-md-4">
            <div className="card h-100 border-0 shadow-sm">
              <div className="card-header bg-white border-0 pt-3 d-flex justify-content-between">
                <h6 className="fw-bold text-uppercase text-muted small">Temp Trend ({analytics.isWarming ? 'Warming' : 'Stable'})</h6>
                <Thermometer size={16} className={analytics.isWarming ? 'text-danger' : 'text-success'} />
              </div>
              <div className="card-body">
                <div style={{ height: '180px' }}>
                  <ResponsiveContainer>
                    <LineChart data={analytics.tempSeries}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="year" fontSize={10} interval={5} />
                      <YAxis domain={['auto', 'auto']} fontSize={10} width={25} />
                      <Tooltip />
                      <Line type="monotone" dataKey="val" stroke="#ef4444" strokeWidth={3} dot={false} name="Max Temp" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <p className="small text-muted mt-2 lh-sm">
                  {analytics.isWarming ? "Steady rise in max temperatures observed." : "Temperatures remain within historical norms."}
                </p>
              </div>
            </div>
          </div>

          {/* 3. Climate Suitability (Battery Bar) */}
          <div className="col-md-4">
            <div className="card h-100 border-0 shadow-sm">
              <div className="card-header bg-white border-0 pt-3">
                <h6 className="fw-bold text-uppercase text-muted small">Crop Suitability</h6>
              </div>
              <div className="card-body d-flex flex-column justify-content-center">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="fw-bold h4 mb-0">{analytics.suitabilityScore}%</span>
                  <span className={`badge ${analytics.suitabilityColor} text-white`}>{analytics.suitabilityLabel}</span>
                </div>

                <div className="progress" style={{ height: '24px' }}>
                  <div
                    className={`progress-bar ${analytics.suitabilityColor}`}
                    style={{ width: `${analytics.suitabilityScore}%` }}
                  ></div>
                </div>

                <div className="mt-4 d-flex gap-2 align-items-start bg-light p-3 rounded">
                  <Zap size={18} className="text-warning mt-1 flex-shrink-0" />
                  <p className="small text-muted mb-0">
                    {analytics.isWarming
                      ? "Heat stress may impact yield. Recommendation: Switch to heat-tolerant hybrids."
                      : "Conditions are ideal for standard varieties. Maximize input efficiency."}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4. Detailed History Table (Simplified) */}
          <div className="col-12">
            <div className="card border-0 shadow-sm">
              <div className="card-header bg-white border-0 pt-4">
                <h6 className="fw-bold mb-0">Recent Climate Log (Last 5 Years)</h6>
              </div>
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0 small">
                  <thead className="bg-light">
                    <tr>
                      <th className="ps-4">Year</th>
                      <th>Rainfall (mm)</th>
                      <th>Status</th>
                      <th>Max Temp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...analytics.annual].reverse().slice(0, 5).map(row => (
                      <tr key={row.year}>
                        <td className="ps-4 fw-bold">{row.year}</td>
                        <td>{row.rainfall}</td>
                        <td>
                          {row.rainfall < 600
                            ? <span className="badge bg-danger-subtle text-danger">Deficit</span>
                            : <span className="badge bg-success-subtle text-success">Good</span>}
                        </td>
                        <td>{row.tmax}°C</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

        </div>
      )}

      {!selectedDistrict && (
        <div className="text-center py-5 text-muted">
          <CloudRain size={48} className="mb-3 opacity-50" />
          <p>Please select a district.</p>
        </div>
      )}
    </div>
  );
};

export default ResearcherClimateDashboard;
