import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { CloudRain, Sun, Droplets, Leaf, ExternalLink, MapPin, AlertTriangle, Wind, ThermometerSun, CalendarCheck } from 'lucide-react';
import { NODE_API_BASE_URL } from '../config';
import { useLocationContext } from '../auth/LocationContext';

function CropAdvisory({ districts, apiBaseUrl }) {
  const { resolvedLocation, loadingLocation } = useLocationContext();
  const [selectedDistrict, setSelectedDistrict] = useState('');

  // Auto-set district from GPS or list
  useEffect(() => {
    if (districts.length === 0 || loadingLocation) return;

    const isInvalid = !selectedDistrict || !districts.includes(selectedDistrict);

    if (resolvedLocation?.district && isInvalid) {
      setSelectedDistrict(resolvedLocation.district);
    } else if (!selectedDistrict) {
      setSelectedDistrict(districts[0]);
    }
  }, [resolvedLocation, districts, selectedDistrict, loadingLocation]);
  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState(false);
  const [climateSignals, setClimateSignals] = useState(null);
  const [ndviSignals, setNdviSignals] = useState(null);
  const [gddState, setGddState] = useState(null);
  const districtRef = useRef(null);

  useEffect(() => {
    if (selectedDistrict) {
      fetchRecommendations();
    }
  }, [selectedDistrict]);

  useEffect(() => {
    const fetchSignals = async () => {
      try {
        const [climateRes, ndviRes] = await Promise.allSettled([
          axios.get(`${NODE_API_BASE_URL}/climate/get`),
          axios.get(`${NODE_API_BASE_URL}/ndvi/fetch`),
        ]);

        if (climateRes.status === 'fulfilled') {
          setClimateSignals(climateRes.value.data);
        }
        if (ndviRes.status === 'fulfilled') {
          setNdviSignals(ndviRes.value.data);
        }
      } catch (err) {
        // silent fallback; advisories will be limited
        console.error('Smart advisory signal fetch failed:', err);
      }

      try {
        const raw = window.localStorage.getItem('farmer_gdd_state');
        if (raw) {
          setGddState(JSON.parse(raw));
        }
      } catch {
        // ignore
      }
    };

    fetchSignals();
  }, []);

  const fetchRecommendations = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${apiBaseUrl}/recommendations/${selectedDistrict}`);
      setRecommendations(response.data);
    } catch (error) {
      console.error('Error fetching recommendations:', error);
      alert('Error fetching recommendations. Please try again.');
    }
    setLoading(false);
  };

  const getCategoryIcon = (category) => {
    if (category.includes('Drought')) return <Sun className="h-5 w-5" />;
    if (category.includes('Flood')) return <CloudRain className="h-5 w-5" />;
    if (category.includes('Heat')) return <Sun className="h-5 w-5" />;
    return <Leaf className="h-5 w-5" />;
  };

  const getCategoryColor = (category) => {
    if (category.includes('Drought')) return 'bg-warning-subtle border-warning-subtle text-warning';
    if (category.includes('Flood')) return 'bg-info-subtle border-info-subtle text-info';
    if (category.includes('Heat')) return 'bg-orange-100 border-orange-200 text-orange-700';
    return 'bg-success-subtle border-success-subtle text-success';
  };

  const getRainfallZoneColor = (zone) => {
    if (zone === 'very_high') return 'bg-primary';
    if (zone === 'high') return 'bg-info';
    if (zone === 'moderate') return 'bg-success';
    if (zone === 'low') return 'bg-warning';
    return 'bg-danger';
  };

  const invalid = !selectedDistrict && touched;

  const buildSmartAdvisories = () => {
    const list = [];
    const climate = climateSignals;
    const ndvi = ndviSignals;
    const gdd = gddState;

    if (climate) {
      if (climate.humidity >= 80 && climate.rainfallToday > 0) {
        list.push({
          key: 'disease',
          icon: Droplets,
          title: 'Disease risk from high humidity',
          text: 'High humidity with recent rainfall can favour fungal diseases. Monitor leaves and use recommended fungicides.',
        });
      }
      if (climate.temperature >= 34) {
        list.push({
          key: 'heat',
          icon: ThermometerSun,
          title: 'Heat stress warning',
          text: 'Afternoon temperatures are high. Prefer irrigation in early morning or late evening to reduce stress.',
        });
      }
      if (climate.windSpeed >= 20) {
        list.push({
          key: 'wind',
          icon: Wind,
          title: 'High wind advisory',
          text: 'Strong winds expected. Support tall crops and avoid spraying during peak winds.',
        });
      }
      if (climate.rainfallToday < 1 && climate.soilMoistureLow) {
        // soilMoistureLow is not provided but reserved for future sensors
      }
    }

    if (ndvi && ndvi.latest != null) {
      if (ndvi.latest < 0.3) {
        list.push({
          key: 'ndvi-stress',
          icon: AlertTriangle,
          title: 'Vegetation stress detected',
          text: 'NDVI suggests poor canopy growth. Check for nutrient deficiency, pests, or prolonged dry spells.',
        });
      }
    }

    if (gdd && gdd.stage) {
      if (gdd.stage === 'Vegetative') {
        list.push({
          key: 'fert-window',
          icon: Leaf,
          title: 'Fertilizer window',
          text: 'Vegetative stage is ideal for nitrogen top dressing. Follow local dose recommendations.',
        });
      }
      if (gdd.stage === 'Grain Filling' || gdd.stage === 'Maturity') {
        list.push({
          key: 'irrigation',
          icon: CloudRain,
          title: 'Irrigation recommended',
          text: 'Ensure adequate moisture during grain filling to protect yield. Avoid waterlogging.',
        });
      }
    }

    return list;
  };

  const smartAdvisories = buildSmartAdvisories();

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="card shadow-sm border-0">
        <div className="card-body border-start border-4 border-primary text-dark">
          <h2 className="h4 fw-bold d-flex align-items-center mb-0">
            <CloudRain className="me-2 text-primary" />
            Climate-Resilient Crop Advisory
          </h2>
          <small className="text-muted">Government-recognized climate-resilient crops based on NICRA/NMSA schemes</small>
        </div>
      </div>

      {/* District Selection */}
      <div className="card shadow-sm">
        <div className="card-body">
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              setTouched(true);
              if (!selectedDistrict) {
                if (districtRef.current) {
                  districtRef.current.focus();
                  districtRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
                return;
              }
              // fetch on demand
              fetchRecommendations();
            }}
          >
            <label className="form-label" htmlFor="advisoryDistrict">Select District for Advisory</label>
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <MapPin className="text-muted" />
              <select
                id="advisoryDistrict"
                ref={districtRef}
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                onBlur={() => setTouched(true)}
                className={`form-select ${invalid ? 'is-invalid' : ''}`}
                aria-invalid={invalid}
                aria-describedby={invalid ? 'advisoryDistrict-error' : undefined}
                required
              >
                <option value="">Choose a district...</option>
                {districts.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </select>
              <button type="submit" className="btn btn-primary">See Resilient Advisory</button>
              {invalid && <div id="advisoryDistrict-error" className="invalid-feedback d-block">Please select a district.</div>}
            </div>
          </form>
        </div>
      </div>

      {loading && (
        <div className="card shadow-sm text-center p-4">
          <div className="spinner-border text-success" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3 text-muted">Loading recommendations...</p>
        </div>
      )}

      {/* Climate Zone Info */}
      {recommendations && !loading && (
        <div className="rounded shadow-sm p-4 text-white" style={{ background: 'linear-gradient(90deg, #16a34a, #059669)' }}>
          <div className="d-flex align-items-center justify-content-between mb-3">
            <div>
              <h3 className="h4 fw-bold mb-0">{recommendations.district}</h3>
              <small className="text-white-50">{recommendations.zone}</small>
            </div>
            <div className={`px-3 py-1 rounded ${getRainfallZoneColor(recommendations.rainfall_zone)} text-white fw-semibold`}>
              {recommendations.rainfall_zone.replace('_', ' ').toUpperCase()} RAINFALL
            </div>
          </div>

          <p className="mb-3 text-white-75">{recommendations.zone_description}</p>

          <div className="row g-3 mt-2">
            <div className="col-6">
              <div className="rounded p-3 bg-white bg-opacity-25">
                <div className="d-flex align-items-center gap-2">
                  <Droplets />
                  <span className="small">Forecast Rainfall</span>
                </div>
                <p className="fs-4 fw-bold m-0">{recommendations.forecast.rainfall} mm</p>
              </div>
            </div>
            <div className="col-6">
              <div className="rounded p-3 bg-white bg-opacity-25">
                <div className="d-flex align-items-center gap-2">
                  <Sun />
                  <span className="small">Forecast Temperature</span>
                </div>
                <p className="fs-4 fw-bold m-0">{recommendations.forecast.temperature}°C</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Crop Recommendations */}
      {recommendations && !loading && (
        <div className="card shadow-sm">
          <div className="card-body">
            <h3 className="h5 fw-bold d-flex align-items-center gap-2 mb-3">
              <Leaf className="text-success" />
              Recommended Climate-Resilient Crops
            </h3>
            <div className="row g-3">
              {recommendations.recommendations.map((rec, index) => (
                <div className="col-12 col-md-6 col-lg-4" key={index}>
                  <div className={`border rounded p-3 ${getCategoryColor(rec.category)} shadow-sm h-100 flex flex-col`}>
                    <div className="d-flex align-items-center justify-content-between mb-2">
                      <h4 className="h6 fw-bold m-0">{rec.crop}</h4>
                      {getCategoryIcon(rec.category)}
                    </div>

                    <div className="bg-white bg-opacity-50 p-2 rounded mb-2 border border-white border-opacity-30">
                      <p className="text-uppercase mb-1" style={{ fontSize: '9px', fontWeight: '900', letterSpacing: '0.05em', color: 'rgba(0,0,0,0.5)' }}>Recommended Variety</p>
                      <p className="fw-black h6 m-0 text-dark">{rec.variety}</p>
                    </div>

                    <div className="flex-grow-1 space-y-2">
                      <p className="small m-0 text-dark" style={{ lineHeight: '1.4' }}>
                        <span className="fw-bold">Traits:</span> {rec.traits}
                      </p>
                      <p className="small m-0 text-dark text-opacity-75 mt-2" style={{ fontStyle: 'italic', fontSize: '11px' }}>
                        <span className="fw-bold">Benefit:</span> {rec.utility}
                      </p>
                    </div>

                    <hr className="my-2 border-dark border-opacity-10" />
                    <p className="text-uppercase small fw-black mb-1 opacity-50" style={{ fontSize: '9px' }}>{rec.category}</p>
                    <p className="small m-0 fw-medium" style={{ fontSize: '11px' }}>{rec.reason}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Government Schemes */}
      {recommendations && !loading && (
        <div className="card shadow-sm">
          <div className="card-body">
            <h3 className="h5 fw-bold mb-3">Government Schemes & Support</h3>
            <div className="row g-3">
              {recommendations.schemes.map((scheme, index) => (
                <div className="col-12 col-md-6" key={index}>
                  <div className="border rounded p-3 hover-shadow">
                    <h4 className="h6 fw-bold text-success mb-2">{scheme.name}</h4>
                    <p className="small text-muted mb-2">{scheme.description}</p>
                    <a href={scheme.link} target="_blank" rel="noopener noreferrer" className="link-primary d-inline-flex align-items-center gap-1">
                      <span>Learn More</span>
                      <ExternalLink size={14} />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Best Practices */}
      {recommendations && !loading && (
        <div className="border-start border-4 border-success bg-success-subtle rounded p-4">
          <h3 className="h5 fw-bold mb-3 d-flex align-items-center gap-2">
            <Leaf size={18} className="text-success" />
            <span>Climate Adaptation Strategies</span>
          </h3>
          <div className="d-flex flex-column gap-2">
            <div className="d-flex align-items-start gap-2">
              <div className="bg-success text-white rounded-circle p-1">
                <Droplets size={16} />
              </div>
              <div>
                <h4 className="h6 fw-semibold m-0">Water Management</h4>
                <p className="small text-muted m-0">Implement drip irrigation, rainwater harvesting, and mulching to conserve water resources.</p>
              </div>
            </div>
            <div className="d-flex align-items-start gap-2">
              <div className="bg-success text-white rounded-circle p-1">
                <Leaf size={16} />
              </div>
              <div>
                <h4 className="h6 fw-semibold m-0">Crop Diversification</h4>
                <p className="small text-muted m-0">Plant multiple climate-resilient crops to spread risk and ensure food security.</p>
              </div>
            </div>
            <div className="d-flex align-items-start gap-2">
              <div className="bg-success text-white rounded-circle p-1">
                <Sun size={16} />
              </div>
              <div>
                <h4 className="h6 fw-semibold m-0">Soil Health Management</h4>
                <p className="small text-muted m-0">Regular soil testing, organic amendments, and crop rotation improve soil resilience.</p>
              </div>
            </div>
            <div className="d-flex align-items-start gap-2">
              <div className="bg-success text-white rounded-circle p-1">
                <CloudRain size={16} />
              </div>
              <div>
                <h4 className="h6 fw-semibold m-0">Weather Monitoring</h4>
                <p className="small text-muted m-0">Use weather forecasts and early warning systems to plan farming activities effectively.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Smart advisory & alerts */}
      {smartAdvisories.length > 0 && (
        <div className="card shadow-sm">
          <div className="card-body">
            <h3 className="h5 fw-bold d-flex align-items-center gap-2 mb-3">
              <AlertTriangle className="text-warning" />
              Smart Advisory & Alerts
            </h3>
            <div className="row g-3">
              {smartAdvisories.map((item) => (
                <div className="col-12 col-md-6 col-lg-4" key={item.key}>
                  <div className="border rounded p-3 bg-white shadow-sm h-100 d-flex flex-column">
                    <div className="d-flex align-items-center gap-2 mb-2">
                      <div className="rounded-circle bg-success-subtle text-success d-flex align-items-center justify-content-center" style={{ width: 28, height: 28 }}>
                        <item.icon size={16} />
                      </div>
                      <h4 className="h6 fw-bold m-0">{item.title}</h4>
                    </div>
                    <p className="small text-muted mb-0 flex-grow-1">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Info Card */}
      {!selectedDistrict && !loading && (
        <div className="border rounded p-4 text-center bg-info-subtle border-info-subtle">
          <MapPin className="mx-auto mb-2 text-info" size={48} />
          <h3 className="h5 fw-bold mb-2">Select a District to Get Started</h3>
          <p className="small text-muted m-0">
            Choose a Karnataka district from the dropdown above to receive personalized climate-resilient crop recommendations.
          </p>
        </div>
      )}
    </div>
  );
}

export default CropAdvisory;
