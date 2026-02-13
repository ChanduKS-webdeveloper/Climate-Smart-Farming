import React from 'react';

const GuestClimateChangeAwareness = () => {
  return (
    <div className="card shadow-sm">
      <div className="card-header bg-warning">
        <h2 className="h4 mb-0">Climate Change Awareness</h2>
      </div>
      <div className="card-body">
        <p className="mb-3 text-muted">
          Climate change is already impacting rainfall patterns, temperature, and extreme weather in Karnataka.
          This directly affects sowing dates, irrigation needs, and crop yields.
        </p>

        <div className="row g-4 mb-3">
          <div className="col-md-6">
            <h5 className="text-danger">Key Challenges</h5>
            <ul className="small mb-0">
              <li>Irregular monsoon and delayed onset of rains</li>
              <li>More frequent droughts and dry spells</li>
              <li>Intense rainfall events causing floods</li>
              <li>Rising temperatures and heat stress on crops</li>
            </ul>
          </div>
          <div className="col-md-6">
            <h5 className="text-success">Climate-Smart Responses</h5>
            <ul className="small mb-0">
              <li>Switching to climate-resilient crop varieties</li>
              <li>Improved water management and micro-irrigation</li>
              <li>Soil health improvement and organic matter management</li>
              <li>Using weather and climate information for farm planning</li>
            </ul>
          </div>
        </div>

        <p className="small text-muted mb-0">
          Akshaya Krishi helps farmers and researchers turn climate data and satellite insights into practical
          decisions to protect food security.
        </p>
      </div>
    </div>
  );
};

export default GuestClimateChangeAwareness;
