import React, { useState } from 'react';
import { Cloud, Leaf, Info, HelpCircle } from 'lucide-react';
import GuestClimateOverview from './GuestClimateOverview';
import GuestNDVIVegetationHealth from './GuestNDVIVegetationHealth';
import GuestClimateChangeAwareness from './GuestClimateChangeAwareness';
import GuestWhyUseThisApp from './GuestWhyUseThisApp';

const GUEST_MODULES = [
  { key: 'climate', label: 'Climate Overview', icon: Cloud },
  { key: 'ndvi', label: 'NDVI Vegetation Health', icon: Leaf },
  { key: 'awareness', label: 'Climate Change Awareness', icon: Info },
  { key: 'why', label: 'Why Use This App?', icon: HelpCircle },
];

const GuestDashboardShell = () => {
  const [active, setActive] = useState('climate');

  const renderActive = () => {
    switch (active) {
      case 'climate':
        return <GuestClimateOverview />;
      case 'ndvi':
        return <GuestNDVIVegetationHealth />;
      case 'awareness':
        return <GuestClimateChangeAwareness />;
      case 'why':
        return <GuestWhyUseThisApp />;
      default:
        return <GuestClimateOverview />;
    }
  };

  return (
    <div className="container-xxl">
      <div className="mb-4">
        <h1 className="h3 fw-bold mb-1">Guest Overview</h1>
        <p className="text-muted mb-0">Explore high-level climate and vegetation insights without creating an account.</p>
      </div>

      <div className="mb-3 overflow-auto">
        <div className="btn-group" role="tablist">
          {GUEST_MODULES.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              className={`btn btn-sm btn-outline-secondary d-flex align-items-center gap-1 me-1 ${
                active === key ? 'active' : ''
              }`}
              onClick={() => setActive(key)}
            >
              <Icon size={14} />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {renderActive()}
    </div>
  );
};

export default GuestDashboardShell;
