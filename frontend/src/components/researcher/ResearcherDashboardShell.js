import React, { useState } from 'react';
import { Cloud, Leaf, ShieldAlert, TrendingUp, LogOut } from 'lucide-react';
import { useAuth } from '../../auth/AuthContext';
import ResearcherClimateDashboard from './ResearcherClimateDashboard';
import ResearcherNDVIAnalysis from './ResearcherNDVIAnalysis';
import CompositeRiskAssessment from './CompositeRiskAssessment';
import ClimateAnalyticsDashboard from './ClimateAnalyticsDashboard';

const RESEARCHER_MODULES = [
  { key: 'analytics', label: 'Climate Analytics', icon: TrendingUp },
  { key: 'climate', label: 'Climate Visualizations', icon: Cloud },
  { key: 'ndvi', label: 'Multi-Year NDVI', icon: Leaf },
  { key: 'risk', label: 'Composite Risk Index', icon: ShieldAlert },
];

const ResearcherDashboardShell = ({ districts, apiBaseUrl }) => {
  const [active, setActive] = useState('analytics');
  const { logout } = useAuth();

  const renderActive = () => {
    switch (active) {
      case 'analytics':
        return <ClimateAnalyticsDashboard />;
      case 'climate':
        return <ResearcherClimateDashboard districts={districts} apiBaseUrl={apiBaseUrl} />;
      case 'ndvi':
        return <ResearcherNDVIAnalysis districts={districts} apiBaseUrl={apiBaseUrl} />;
      case 'risk':
        return <CompositeRiskAssessment />;
      default:
        return <ClimateAnalyticsDashboard />;
    }
  };

  return (
    <div className="container-xxl">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4 mt-4">
        <div>
          <h1 className="h3 fw-bold mb-1">Researcher Dashboard</h1>
          <p className="text-muted mb-0">Advanced climate, NDVI and risk analytics for research use.</p>
        </div>
        <button
          onClick={logout}
          className="btn btn-outline-danger d-flex align-items-center gap-2"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>

      <div className="mb-3 overflow-auto">
        <div className="btn-group" role="tablist">
          {RESEARCHER_MODULES.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              className={`btn btn-sm btn-outline-primary d-flex align-items-center gap-1 me-1 ${active === key ? 'active' : ''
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

export default ResearcherDashboardShell;
