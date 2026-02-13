import React, { useState } from 'react';
import { Activity, ThermometerSun, Droplets, Leaf, TrendingUp, CloudRain, Recycle, MapPinOff } from 'lucide-react';
import RealTimeClimateDashboard from './RealTimeClimateDashboard';
import GDDHarvestProgress from './GDDHarvestProgress';
import WaterIntelligence from './WaterIrrigation';
import AgroEyeDashboard from '../AgroEyeDashboard'; // Changed import
import YieldInputForm from './YieldInputForm';
import ClimateResilientCropAdvisory from './ClimateResilientCropAdvisory';
import SustainabilityAdaptationStrategy from './SustainabilityAdaptationStrategy';
import { useLocationContext } from '../../auth/LocationContext';
import { useAuth } from '../../auth/AuthContext';
import { LogOut } from 'lucide-react';

const FARMER_MODULES = [
  { key: 'climate', label: 'Climate Dashboard', icon: Activity },
  { key: 'gdd', label: 'GDD Tracker', icon: ThermometerSun },
  { key: 'water', label: 'Water & Irrigation', icon: Droplets },
  { key: 'agroeye', label: 'AgroEye Phenology', icon: Leaf }, // Renamed Key & Label
  { key: 'yield_gps', label: 'Yield (GPS + NPK)', icon: TrendingUp },
  { key: 'advisory', label: 'Resilient Crop Advisory', icon: CloudRain },
  { key: 'sustain', label: 'Sustainability Insights', icon: Recycle },
];

const FarmerDashboard = ({ districts, apiBaseUrl }) => {
  const [active, setActive] = useState('climate');
  const { permissionDenied, locationError, refreshLocation, loadingLocation, setManualLocation } = useLocationContext();
  const { logout } = useAuth();

  const renderActive = () => {
    switch (active) {
      case 'climate':
        return <RealTimeClimateDashboard />;
      case 'gdd':
        return <GDDHarvestProgress />;
      case 'water':
        return <WaterIntelligence districts={districts} apiBaseUrl={apiBaseUrl} />;
      case 'agroeye': // Changed Case
        return <AgroEyeDashboard />;
      case 'yield_gps':
        return <YieldInputForm />;
      case 'advisory':
        return <ClimateResilientCropAdvisory districts={districts} apiBaseUrl={apiBaseUrl} />;
      case 'sustain':
        return <SustainabilityAdaptationStrategy districts={districts} apiBaseUrl={apiBaseUrl} />;
      default:
        return <RealTimeClimateDashboard districts={districts} apiBaseUrl={apiBaseUrl} />;
    }
  };

  const showOverlay = permissionDenied || (locationError && !loadingLocation);

  if (showOverlay) {
    const isOutside = locationError && locationError.toLowerCase().includes('outside service area');

    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/80 px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <MapPinOff size={24} />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-1">
            {isOutside ? 'Outside Service Area' : 'Enable Location for Farm Insights'}
          </h1>
          <p className="text-sm text-gray-600 mb-4">
            {isOutside
              ? 'This dashboard currently provides insights only for Karnataka. Please select a district manually to explore farm data.'
              : 'This dashboard is now fully GPS-driven. Please allow location access in your browser settings to see rainfall, NDVI, yield and sustainability cards for your farm.'}
          </p>
          {locationError && <p className="text-xs text-red-600 mb-4 font-medium">{locationError}</p>}
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={refreshLocation}
              className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-green-600 text-white text-sm font-semibold shadow hover:bg-green-700 transition-colors"
            >
              Try Again / Refresh GPS
            </button>
            {districts && districts.length > 0 && (
              <div className="mt-2 pt-4 border-t border-gray-100">
                <p className="text-xs text-gray-500 mb-2 font-bold uppercase tracking-wider">Manual Fallback</p>
                <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-1">
                  {districts.map(d => (
                    <button
                      key={d}
                      onClick={() => setManualLocation(d)}
                      className="px-2 py-1.5 bg-slate-50 hover:bg-green-50 text-slate-700 text-[11px] rounded border border-slate-200 hover:border-green-300 transition-all font-medium"
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }


  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-1">Farmer Dashboard</h1>
          <p className="text-sm text-gray-600">
            District-specific climate intelligence, GDD tracking, NDVI, advisory, and data capture.
          </p>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg border border-red-200 transition-colors font-medium text-sm"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>

      <div className="mb-6 overflow-x-auto">
        <div className="flex flex-nowrap gap-2 pb-1 min-w-max">
          {FARMER_MODULES.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setActive(key)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-medium whitespace-nowrap transition-colors shadow-sm ${active === key
                ? 'bg-green-600 border-green-600 text-white shadow-md'
                : 'bg-white border-green-600 text-green-700 hover:bg-green-50'
                }`}
            >
              <Icon size={16} />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {renderActive()}
    </div>
  );
};

export default FarmerDashboard;
