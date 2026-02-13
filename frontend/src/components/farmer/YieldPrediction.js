import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Download, AlertTriangle, TrendingUp, CheckCircle } from 'lucide-react';
import { useLocationContext } from '../../auth/LocationContext';

function YieldPrediction({ districts, apiBaseUrl }) {
  const { resolvedLocation, loadingLocation, permissionDenied } = useLocationContext();

  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedCrop, setSelectedCrop] = useState('');
  const [crops, setCrops] = useState([]);
  const [historicalData, setHistoricalData] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [allPredictions, setAllPredictions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState({ district: false, crop: false });
  const districtRef = useRef(null);
  const cropRef = useRef(null);

  useEffect(() => {
    fetchCrops();
  }, []);

  useEffect(() => {
    if (selectedDistrict) {
      fetchHistoricalData();
      fetchAllPredictions();
    }
  }, [selectedDistrict]);

  // Initialise district from GPS-resolved location once available
  useEffect(() => {
    if (resolvedLocation?.district && !selectedDistrict) {
      setSelectedDistrict(resolvedLocation.district);
    }
  }, [resolvedLocation, selectedDistrict]);

  const fetchCrops = async () => {
    try {
      const response = await axios.get(`${apiBaseUrl}/crops`);
      setCrops(response.data.crops);
      setSelectedCrop(response.data.crops[0]);
    } catch (error) {
      console.error('Error fetching crops:', error);
    }
  };

  const fetchHistoricalData = async () => {
    try {
      const response = await axios.get(`${apiBaseUrl}/historical/${selectedDistrict}`);
      setHistoricalData(response.data);
    } catch (error) {
      console.error('Error fetching historical data:', error);
    }
  };

  const fetchAllPredictions = async () => {
    try {
      const response = await axios.get(`${apiBaseUrl}/predict-all/${selectedDistrict}`);
      setAllPredictions(response.data.predictions);
    } catch (error) {
      console.error('Error fetching predictions:', error);
    }
  };

  const handlePredict = async (e) => {
    if (e) e.preventDefault();
    const hasDistrict = !!selectedDistrict;
    const hasCrop = !!selectedCrop;
    setTouched({ district: true, crop: true });
    if (!hasDistrict || !hasCrop) {
      // focus first invalid control
      if (!hasDistrict && districtRef.current) {
        districtRef.current.focus();
        districtRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else if (!hasCrop && cropRef.current) {
        cropRef.current.focus();
        cropRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${apiBaseUrl}/predict`, {
        district: selectedDistrict,
        crop: selectedCrop,
        year: 2024
      });
      setPrediction(response.data);
    } catch (error) {
      console.error('Error predicting yield:', error);
      alert('Error predicting yield. Please try again.');
    }
    setLoading(false);
  };

  const handleExportPDF = async () => {
    try {
      const response = await axios.get(`${apiBaseUrl}/export-report/${selectedDistrict}`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `yield_report_${selectedDistrict}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Error exporting PDF:', error);
      alert('Error exporting report. Please try again.');
    }
  };

  const getStatusIcon = (status) => {
    if (status === 'Stable') return <CheckCircle className="h-5 w-5 text-success" />;
    if (status === 'At Risk') return <AlertTriangle className="h-5 w-5 text-warning" />;
    return <AlertTriangle className="h-5 w-5 text-danger" />;
  };

  const getStatusColor = (status) => {
    if (status === 'Stable') return 'bg-success-subtle text-success border-success-subtle';
    if (status === 'At Risk') return 'bg-warning-subtle text-warning border-warning-subtle';
    return 'bg-danger-subtle text-danger border-danger-subtle';
  };

  const districtInvalid = !selectedDistrict && touched.district;
  const cropInvalid = !selectedCrop && touched.crop;

  const isLocationLoading = loadingLocation && !resolvedLocation && !permissionDenied;

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="card shadow-sm border-0">
        <div className="card-body border-start border-4 border-success">
          <h2 className="h4 fw-bold d-flex align-items-center mb-0">
            <TrendingUp className="me-2 text-success" />
            Crop Yield Prediction & Recommendation
          </h2>
          <small className="text-muted">AI-powered predictions for Karnataka districts using Random Forest model</small>
        </div>
      </div>

      {isLocationLoading && (
        <div className="card shadow-sm border-0">
          <div className="card-body py-2">
            <div className="placeholder-glow">
              <span className="placeholder col-6" />
            </div>
          </div>
        </div>
      )}

      {/* Selection Panel */}
      <div className="card shadow-sm">
        <div className="card-body">
          <form noValidate onSubmit={handlePredict}>
            <div className="row g-3">
              <div className="col-12 col-md-4">
                <label className="form-label" htmlFor="districtSelect">Select District</label>
                <select
                  id="districtSelect"
                  ref={districtRef}
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, district: true }))}
                  className={`form-select ${districtInvalid ? 'is-invalid' : ''}`}
                  aria-invalid={districtInvalid}
                  aria-describedby={districtInvalid ? 'district-error' : undefined}
                  required
                >
                  <option value="">Choose a district...</option>
                  {districts.map((district) => (
                    <option key={district} value={district}>
                      {district}
                    </option>
                  ))}
                </select>
                {districtInvalid && <div id="district-error" className="invalid-feedback">Please select a district.</div>}
              </div>

              <div className="col-12 col-md-4">
                <label className="form-label" htmlFor="cropSelect">Select Crop</label>
                <select
                  id="cropSelect"
                  ref={cropRef}
                  value={selectedCrop}
                  onChange={(e) => setSelectedCrop(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, crop: true }))}
                  className={`form-select ${cropInvalid ? 'is-invalid' : ''}`}
                  aria-invalid={cropInvalid}
                  aria-describedby={cropInvalid ? 'crop-error' : undefined}
                  required
                >
                  {crops.map((crop) => (
                    <option key={crop} value={crop}>
                      {crop}
                    </option>
                  ))}
                </select>
                {cropInvalid && <div id="crop-error" className="invalid-feedback">Please select a crop.</div>}
              </div>

              <div className="col-12 col-md-4 d-flex align-items-end">
                <button
                  type="submit"
                  disabled={!selectedDistrict || !selectedCrop || loading}
                  className="btn btn-success w-100"
                >
                  {loading ? 'Predicting...' : 'Predict Yield'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Prediction Result */}
      {prediction && (
        <div className="card shadow-sm animate-slide-up">
          <div className="card-body">
            <h3 className="h5 fw-bold mb-3">
              Prediction Results for {selectedCrop} in {selectedDistrict}
            </h3>

            <div className="row g-3 mb-3">
              <div className="col-12 col-md-4">
                <div className="rounded p-3 border bg-primary-subtle border-primary-subtle">
                  <p className="small text-primary fw-semibold mb-1">Predicted Yield</p>
                  <p className="fs-4 fw-bold text-primary m-0">
                    {prediction.predicted_yield.toLocaleString()} kg/ha
                  </p>
                </div>
              </div>
              <div className="col-12 col-md-4">
                <div className="rounded p-3 border bg-purple-100 border-purple-200">
                  <p className="small text-purple fw-semibold mb-1">Historical Average</p>
                  <p className="fs-4 fw-bold text-purple m-0">
                    {prediction.historical_average.toLocaleString()} kg/ha
                  </p>
                </div>
              </div>
              <div className="col-12 col-md-4">
                <div className={`rounded p-3 border ${getStatusColor(prediction.status)}`}>
                  <div className="d-flex align-items-center justify-content-between">
                    <p className="small fw-medium m-0">Status</p>
                    {getStatusIcon(prediction.status)}
                  </div>
                  <p className="fs-4 fw-bold m-0 mt-1">{prediction.status}</p>
                  <p className="small m-0 mt-1">
                    {prediction.change_percent > 0 ? '+' : ''}
                    {prediction.change_percent.toFixed(1)}% change
                  </p>
                </div>
              </div>
            </div>

            {/* AI Insight */}
            <div className="border-start border-4 border-success bg-success-subtle rounded p-3 mb-3">
              <p className="small fw-semibold text-success mb-1">🤖 AI Insight</p>
              <p className="m-0">{prediction.insight}</p>
            </div>

            {/* Climate Data */}
            <div className="row g-3">
              <div className="col-12 col-md-4">
                <div className="rounded p-3 border bg-warning-subtle border-warning-subtle">
                  <p className="text-warning small m-0">Temperature</p>
                  <p className="fs-5 fw-bold m-0">{prediction.climate_data.temperature}°C</p>
                </div>
              </div>
              <div className="col-12 col-md-4">
                <div className="rounded p-3 border bg-info-subtle border-info-subtle">
                  <p className="text-info small m-0">Rainfall</p>
                  <p className="fs-5 fw-bold m-0">{prediction.climate_data.rainfall}mm</p>
                </div>
              </div>
              <div className="col-12 col-md-4">
                <div className="rounded p-3 border bg-cyan-100 border-cyan-200">
                  <p className="text-primary small m-0">Humidity</p>
                  <p className="fs-5 fw-bold m-0">{prediction.climate_data.humidity}%</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* All Crops Overview */}
      {allPredictions.length > 0 && (
        <div className="card shadow-sm">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3 className="h5 fw-bold m-0">All Crops Overview - {selectedDistrict}</h3>
              <button onClick={handleExportPDF} className="btn btn-primary d-inline-flex align-items-center gap-2">
                <Download size={18} />
                <span>Export PDF</span>
              </button>
            </div>

            <div className="table-responsive">
              <table className="table table-striped">
                <thead>
                  <tr>
                    <th>Crop</th>
                    <th>Predicted Yield (kg/ha)</th>
                    <th>Change %</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {allPredictions.map((pred) => (
                    <tr key={pred.crop}>
                      <td className="fw-medium">{pred.crop}</td>
                      <td>{pred.predicted_yield.toLocaleString()}</td>
                      <td className={pred.change_percent >= 0 ? 'text-success fw-semibold' : 'text-danger fw-semibold'}>
                        {pred.change_percent > 0 ? '+' : ''}{pred.change_percent.toFixed(1)}%
                      </td>
                      <td>
                        <span className={`badge rounded-pill ${
                          pred.status === 'Stable' ? 'bg-success-subtle text-success' : pred.status === 'At Risk' ? 'bg-warning-subtle text-warning' : 'bg-danger-subtle text-danger'
                        }`}>
                          {pred.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Bar Chart */}
            <div className="mt-3">
              <h4 className="h6 fw-semibold mb-2">Yield Comparison</h4>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={allPredictions}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="crop" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="predicted_yield" fill="#16a34a" name="Predicted Yield (kg/ha)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Historical Trends */}
      {historicalData && (
        <div className="card shadow-sm">
          <div className="card-body">
            <h3 className="h5 fw-bold mb-3">Historical Yield Trends - {selectedDistrict}</h3>
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={historicalData.yields}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="year" />
                <YAxis />
                <Tooltip />
                <Legend />
                {crops.map((crop, index) => (
                  <Line
                    key={crop}
                    type="monotone"
                    dataKey="yield_kg_per_ha"
                    data={historicalData.yields.filter(d => d.crop === crop)}
                    name={crop}
                    stroke={['#16a34a', '#0ea5e9', '#f59e0b', '#ef4444', '#8b5cf6'][index % 5]}
                    strokeWidth={2}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}

export default YieldPrediction;
