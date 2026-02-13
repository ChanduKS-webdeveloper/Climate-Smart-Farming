import React from 'react';
import { Cloud, Sun, CloudRain, Wind, Thermometer } from 'lucide-react';

const GuestClimateOverview = () => {
  return (
    <div className="card shadow-sm">
      <div className="card-header bg-info text-white">
        <h2 className="h4 mb-0">
          <Cloud className="d-inline me-2" size={24} />
          Climate Overview - Karnataka Agriculture
        </h2>
      </div>
      <div className="card-body">
        <div className="alert alert-info">
          <h5>🌤️ Understanding Climate Impact on Agriculture</h5>
          <p className="mb-0">
            Learn about how climate factors affect farming in Karnataka and the importance of climate-smart practices.
          </p>
        </div>

        {/* Key Climate Factors */}
        <div className="row g-4 mb-4">
          <div className="col-md-6 col-lg-3">
            <div className="card text-center h-100 border-warning">
              <div className="card-body">
                <Thermometer className="text-warning mb-2" size={48} />
                <h5 className="card-title">Temperature</h5>
                <p className="card-text small">
                  Affects crop growth cycles and water requirements
                </p>
              </div>
            </div>
          </div>

          <div className="col-md-6 col-lg-3">
            <div className="card text-center h-100 border-primary">
              <div className="card-body">
                <CloudRain className="text-primary mb-2" size={48} />
                <h5 className="card-title">Rainfall</h5>
                <p className="card-text small">
                  Critical for irrigation and crop selection
                </p>
              </div>
            </div>
          </div>

          <div className="col-md-6 col-lg-3">
            <div className="card text-center h-100 border-info">
              <div className="card-body">
                <Wind className="text-info mb-2" size={48} />
                <h5 className="card-title">Humidity</h5>
                <p className="card-text small">
                  Influences disease risk and plant health
                </p>
              </div>
            </div>
          </div>

          <div className="col-md-6 col-lg-3">
            <div className="card text-center h-100 border-success">
              <div className="card-body">
                <Sun className="text-success mb-2" size={48} />
                <h5 className="card-title">Sunshine</h5>
                <p className="card-text small">
                  Essential for photosynthesis and yield
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Climate Zones of Karnataka */}
        <div className="card mb-4">
          <div className="card-header bg-success text-white">
            <h5 className="mb-0">Karnataka's Agricultural Climate Zones</h5>
          </div>
          <div className="card-body">
            <div className="row">
              <div className="col-md-6">
                <h6 className="text-primary">☀️ Dry Zone</h6>
                <p className="small">
                  <strong>Districts:</strong> Bagalkot, Belgaum, Bijapur, Raichur<br/>
                  <strong>Characteristics:</strong> Low rainfall (400-600mm), hot climate<br/>
                  <strong>Main Crops:</strong> Jowar, Groundnut, Cotton
                </p>
              </div>
              <div className="col-md-6">
                <h6 className="text-success">🌧️ Heavy Rainfall Zone</h6>
                <p className="small">
                  <strong>Districts:</strong> Dakshina Kannada, Udupi, Uttara Kannada<br/>
                  <strong>Characteristics:</strong> High rainfall (>3000mm), humid<br/>
                  <strong>Main Crops:</strong> Rice, Arecanut, Coconut
                </p>
              </div>
              <div className="col-md-6">
                <h6 className="text-info">💧 Moderate Rainfall Zone</h6>
                <p className="small">
                  <strong>Districts:</strong> Mysore, Mandya, Tumkur<br/>
                  <strong>Characteristics:</strong> Moderate rainfall (600-900mm)<br/>
                  <strong>Main Crops:</strong> Ragi, Paddy, Sugarcane
                </p>
              </div>
              <div className="col-md-6">
                <h6 className="text-warning">⛰️ Hilly Zone</h6>
                <p className="small">
                  <strong>Districts:</strong> Chikmagalur, Kodagu, Hassan<br/>
                  <strong>Characteristics:</strong> Cool climate, good rainfall<br/>
                  <strong>Main Crops:</strong> Coffee, Cardamom, Pepper
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Climate Change Impact */}
        <div className="card border-warning">
          <div className="card-header bg-warning">
            <h5 className="mb-0">⚠️ Climate Change Challenges</h5>
          </div>
          <div className="card-body">
            <div className="row">
              <div className="col-md-6">
                <ul className="list-unstyled">
                  <li>🔴 Irregular monsoon patterns</li>
                  <li>🔴 Increasing temperature extremes</li>
                  <li>🔴 Unpredictable rainfall</li>
                  <li>🔴 More frequent droughts</li>
                </ul>
              </div>
              <div className="col-md-6">
                <ul className="list-unstyled">
                  <li>🔴 Changing pest patterns</li>
                  <li>🔴 Soil degradation</li>
                  <li>🔴 Water scarcity</li>
                  <li>🔴 Crop yield variations</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="mt-4 text-center p-4 bg-light rounded">
          <h5>📱 Want to Access Advanced Features?</h5>
          <p className="text-muted">
            Sign up as a Farmer to get personalized climate advisories and predictions for your farm!
          </p>
          <button className="btn btn-success me-2">Signup as Farmer</button>
          <button className="btn btn-outline-primary">Learn More</button>
        </div>
      </div>
    </div>
  );
};

export default GuestClimateOverview;
