import React from 'react';

const GuestWhyUseThisApp = () => {
  return (
    <div className="card shadow-sm">
      <div className="card-header bg-primary text-white">
        <h2 className="h4 mb-0">Why Use Akshaya Krishi?</h2>
      </div>
      <div className="card-body">
        <p className="mb-3">
          Akshaya Krishi is designed to bring climate intelligence, satellite insights, and AI-driven analytics to
          farmers and researchers in Karnataka.
        </p>

        <div className="row g-4 mb-3">
          <div className="col-md-4">
            <h5 className="text-success">For Farmers</h5>
            <ul className="small mb-0">
              <li>District-specific climate dashboards</li>
              <li>AI-based crop yield prediction</li>
              <li>Climate-resilient crop advisory</li>
              <li>Sustainability and adaptation tips</li>
            </ul>
          </div>
          <div className="col-md-4">
            <h5 className="text-info">For Researchers</h5>
            <ul className="small mb-0">
              <li>Advanced climate visualizations</li>
              <li>Multi-year NDVI analysis</li>
              <li>Composite risk index exploration</li>
              <li>Data export for external tools</li>
            </ul>
          </div>
          <div className="col-md-4">
            <h5 className="text-secondary">For Guests & Policy Makers</h5>
            <ul className="small mb-0">
              <li>High-level climate overviews</li>
              <li>Vegetation health summaries</li>
              <li>Awareness on climate risks</li>
              <li>Understanding benefits of climate-smart agriculture</li>
            </ul>
          </div>
        </div>

        <p className="small text-muted mb-0">
          Start as a Guest to explore, then sign up as a Farmer or Researcher to unlock full analytics and
          district-specific decision support.
        </p>
      </div>
    </div>
  );
};

export default GuestWhyUseThisApp;
