import React from 'react';
import { Leaf, BarChart3, Map } from 'lucide-react';

const GuestNDVIVegetationHealth = () => {
  return (
    <div className="card shadow-sm">
      <div className="card-header bg-success text-white">
        <h2 className="h4 mb-0">
          <Leaf className="d-inline me-2" size={24} />
          NDVI Vegetation Health Overview
        </h2>
      </div>
      <div className="card-body">
        <p className="mb-3 text-muted">
          NDVI (Normalized Difference Vegetation Index) shows how healthy and green the vegetation is in a region.
        </p>

        <div className="row g-4 mb-3">
          <div className="col-md-6">
            <div className="card h-100 border-success">
              <div className="card-body">
                <h5 className="card-title text-success">
                  <BarChart3 className="me-2" size={18} />
                  Typical NDVI Ranges
                </h5>
                <ul className="small mb-0">
                  <li><strong>&lt; 0.2</strong> – Bare soil / very sparse vegetation</li>
                  <li><strong>0.2 – 0.4</strong> – Moderate vegetation</li>
                  <li><strong>&gt; 0.4</strong> – Dense, healthy vegetation</li>
                </ul>
              </div>
            </div>
          </div>
          <div className="col-md-6">
            <div className="card h-100 border-success">
              <div className="card-body">
                <h5 className="card-title text-success">
                  <Map className="me-2" size={18} />
                  What You Will See Here
                </h5>
                <p className="small mb-0">
                  In the full version, this module will show NDVI maps and charts for Karnataka districts using
                  satellite data, helping you quickly understand where vegetation is stressed or thriving.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="small text-muted mb-0">
          Sign up as a Farmer or Researcher to unlock detailed NDVI time-series, anomaly detection, and
          district-specific crop health insights.
        </p>
      </div>
    </div>
  );
};

export default GuestNDVIVegetationHealth;
